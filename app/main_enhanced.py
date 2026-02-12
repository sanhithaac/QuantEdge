from fastapi import FastAPI, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta, datetime
import yfinance as yf
import numpy as np
import redis
import json
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

# Import inner modules
from app.market import get_stock_data, get_option_chain
from app.pricing import (
    black_scholes, binomial_tree_pricing, monte_carlo_pricing, 
    calculate_greeks, calculate_time_to_expiry, CPP_AVAILABLE
)
from app.risk import calculate_var, run_stress_test, calculate_portfolio_greeks
from app.db_models import init_db, get_db, User, Portfolio, Transaction, Watchlist, PriceAlert, PortfolioSnapshot
from app.schemas import (
    UserCreate, UserResponse, TransactionCreate, TransactionResponse, PortfolioItem,
    WatchlistCreate, WatchlistItem, AlertCreate, AlertResponse,
    PortfolioPerformance, PortfolioHistory,
    OptionPricingRequest, BinomialPricingRequest, MonteCarloPricingRequest, 
    VarRequest, StressTestRequest, RiskPortfolioItem,
    ForwardSimulationRequest, ForwardSimulationResponse
)
from app.auth import (
    authenticate_user, create_access_token, get_current_active_user,
    get_password_hash, ACCESS_TOKEN_EXPIRE_MINUTES
)
from app.services import get_user_portfolio, get_user_transactions, execute_trade

# WebSocket and Kafka imports
from app.websocket_manager import manager

app = FastAPI(title="QuantEdge Trading Platform", version="2.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
init_db()

# Redis Setup
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
try:
    redis_client = redis.Redis(
        host=REDIS_HOST, 
        port=REDIS_PORT, 
        db=0, 
        decode_responses=True,
        socket_connect_timeout=0.5
    )
    redis_client.ping() # Check connection
except Exception as e:
    logging.warning(f"Redis connection failed. Caching disabled. Reason: {e}")
    redis_client = None

# Start Kafka consumer on startup
@app.on_event("startup")
async def startup_event():
    """Initialize Kafka consumer for real-time streaming"""
    # try:
    #     manager.start_kafka_consumer()
    # except Exception as e:
    #     logging.warning(f"Kafka not available - {e}")
    pass

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    await manager.stop_kafka_consumer()

def get_redis():
    return redis_client

def get_cache_key(prefix: str, params: dict):
    # Sort keys for consistent hashing
    param_str = json.dumps(params, sort_keys=True)
    return f"{prefix}:{param_str}"

# ----------------- Helper Functions -----------------
def get_cached_market_data(symbol: str):
    """
    Get current price and volatility with Redis caching (60s TTL)
    """
    try:
        if not redis_client:
            return _fetch_market_data(symbol)
        cache_key = f"market_data:{symbol.upper()}"
        cached = redis_client.get(cache_key)
        if cached:
            return json.loads(cached)
        data = _fetch_market_data(symbol)
        if data:
            redis_client.setex(cache_key, 60, json.dumps(data)) # 1 minute cache
        return data
    except Exception as e:
        logging.error(f"Error in get_cached_market_data: {e}")
        return {"price": 0.0, "volatility": 0.2, "change": 0.0}

def _fetch_market_data(symbol: str):
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="1mo")
        if hist.empty:
            return {"price": 0.0, "volatility": 0.2, "change": 0.0}
        current_price = float(hist["Close"].iloc[-1])
        # Calculate Volatility (Annualized)
        returns = hist["Close"].pct_change().dropna()
        volatility = float(returns.std() * np.sqrt(252)) if len(returns) > 1 else 0.2
        # Calculate Change
        prev_price = float(hist["Close"].iloc[-2]) if len(hist) > 1 else current_price
        change_percent = ((current_price - prev_price) / prev_price * 100) if prev_price > 0 else 0.0
        return {
            "price": current_price,
            "volatility": volatility, 
            "change_percent": change_percent
        }
    except Exception as e:
        logging.error(f"Error in _fetch_market_data: {e}")
        return {"price": 0.0, "volatility": 0.2, "change": 0.0}

@app.get("/")
def root():
    return {
        "message": "QuantEdge Trading Platform API",
        "version": "2.0",
        "features": [
            "User Authentication (JWT)",
            "Live Market Data (yfinance, Redis Cached)",
            "Options Pricing (Black-Scholes, Binomial, Monte Carlo - Numba Optimized)",
            "Risk Analytics (Value at Risk - Full Revaluation, Stress Testing)",
            "Portfolio Management (Greeks Analysis)",
            "Watchlist & Alerts"
        ]
    }

# ==================== AUTHENTICATION ====================

# ==================== HEALTH CHECK ====================
@app.get("/health")
def health_check():
    """Health check endpoint for monitoring"""
    redis_status = False
    try:
        if redis_client:
            redis_client.ping()
            redis_status = True
    except Exception as e:
        logging.warning(f"Health check: Redis unavailable: {e}")
    return {
        "status": "ok",
        "redis": redis_status,
        "version": "2.0"
    }

@app.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    new_user = User(
        username=user.username,
        email=user.email,
        hashed_password=get_password_hash(user.password),
        full_name=user.full_name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    return current_user

# ==================== PORTFOLIO ====================

@app.get("/portfolio", response_model=list[PortfolioItem])
async def get_portfolio(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    portfolio = get_user_portfolio(db, current_user.id)
    enriched = []
    
    for item in portfolio:
        market_data = get_cached_market_data(item.symbol)
        current_price = market_data["price"]
        volatility = market_data["volatility"]
        
        # PnL
        pnl = (current_price - item.avg_price) * item.quantity
        
        # Calculate Greeks if Option
        greeks = {}
        if item.option_type in ["call", "put"] and item.expiry and item.strike:
            try:
                T = calculate_time_to_expiry(item.expiry)
                # Use Numba-optimized Greeks
                greeks = calculate_greeks(
                    current_price, 
                    item.strike, 
                    T, 
                    0.05, # Risk free rate assumption
                    volatility, 
                    item.option_type
                )
            except Exception as e:
                logging.error(f"Error calculating Greeks for {item.symbol}: {e}")
        
        enriched.append(PortfolioItem(
            id=item.id,
            symbol=item.symbol,
            option_type=item.option_type,
            strike=item.strike,
            expiry=item.expiry,
            quantity=item.quantity,
            avg_price=item.avg_price,
            current_price=current_price,
            pnl=pnl,
            volatility=volatility,
            delta=greeks.get("delta"),
            gamma=greeks.get("gamma"),
            theta=greeks.get("theta"),
            vega=greeks.get("vega"),
            rho=greeks.get("rho")
        ))
    return enriched

@app.get("/risk/portfolio", response_model=list[PortfolioItem])
async def get_risk_portfolio(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return await get_portfolio(current_user, db)

@app.get("/portfolio/performance", response_model=PortfolioPerformance)
async def get_portfolio_performance(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    portfolio = get_user_portfolio(db, current_user.id)
    total_value = 0.0
    total_cost = 0.0
    
    for item in portfolio:
        market_data = get_cached_market_data(item.symbol)
        current_price = market_data["price"]
        
        total_value += current_price * item.quantity
        total_cost += item.avg_price * item.quantity
    
    total_pnl = total_value - total_cost
    pnl_percent = (total_pnl / total_cost * 100) if total_cost > 0 else 0.0
    
    return PortfolioPerformance(
        total_value=total_value + current_user.cash_balance,
        cash_balance=current_user.cash_balance,
        invested_value=total_value,
        total_pnl=total_pnl,
        pnl_percent=pnl_percent,
        positions_count=len(portfolio)
    )

@app.get("/portfolio/history", response_model=list[PortfolioHistory])
async def get_portfolio_history(
    days: int = 30,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    snapshots = db.query(PortfolioSnapshot).filter(
        PortfolioSnapshot.user_id == current_user.id
    ).order_by(PortfolioSnapshot.timestamp.desc()).limit(days).all()
    
    return [
        PortfolioHistory(
            timestamp=snap.timestamp,
            total_value=snap.total_value,
            pnl=snap.pnl
        ) for snap in reversed(snapshots)
    ]

# ==================== TRADING ====================

@app.post("/trade", response_model=TransactionResponse)
async def create_trade(
    trade: TransactionCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return execute_trade(db, current_user.id, trade)

@app.get("/transactions", response_model=list[TransactionResponse])
async def get_transactions(
    limit: int = 50,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return get_user_transactions(db, current_user.id, limit)

# ==================== WATCHLIST ====================

@app.get("/watchlist", response_model=list[WatchlistItem])
async def get_watchlist(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    items = db.query(Watchlist).filter(Watchlist.user_id == current_user.id).all()
    enriched = []
    for item in items:
        market_data = get_cached_market_data(item.symbol)
        
        enriched.append(WatchlistItem(
            id=item.id,
            symbol=item.symbol,
            notes=item.notes,
            created_at=item.created_at,
            current_price=market_data["price"],
            change_percent=market_data["change_percent"]
        ))
    return enriched

@app.post("/watchlist")
async def add_to_watchlist(
    item: WatchlistCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    existing = db.query(Watchlist).filter(
        Watchlist.user_id == current_user.id,
        Watchlist.symbol == item.symbol.upper()
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Symbol already in watchlist")
    
    new_item = Watchlist(
        user_id=current_user.id,
        symbol=item.symbol.upper(),
        notes=item.notes
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return {"message": "Added to watchlist", "id": new_item.id}

@app.delete("/watchlist/{item_id}")
async def remove_from_watchlist(
    item_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    item = db.query(Watchlist).filter(
        Watchlist.id == item_id,
        Watchlist.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Removed from watchlist"}

# ==================== MARKET DATA ====================

@app.get("/market/{symbol}")
def market(symbol: str):
    return get_stock_data(symbol)

@app.get("/option-chain/{symbol}/{expiry}")
def option_chain(symbol: str, expiry: str):
    return get_option_chain(symbol, expiry)

@app.get("/historical/{symbol}")
def get_historical_data(symbol: str, period: str = "1mo"):
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        data = []
        for index, row in hist.iterrows():
            data.append({
                "timestamp": index.isoformat(),
                "open": float(row["Open"]),
                "high": float(row["High"]),
                "low": float(row["Low"]),
                "close": float(row["Close"]),
                "volume": int(row["Volume"])
            })
        return {"symbol": symbol, "period": period, "data": data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== PRICING ENDPOINTS ====================

@app.post("/price/black-scholes")
def price_black_scholes_endpoint(req: OptionPricingRequest):
    cache_key = get_cache_key("bs_v2", req.dict())
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except:
            pass

    price = black_scholes(req.S, req.K, req.T, req.r, req.sigma, req.option_type)
    # Greeks via Numba
    greeks = calculate_greeks(
        req.S, req.K, req.T, req.r, req.sigma, req.option_type, 
        method=req.greeks_method
    )
    
    model_name = f"Black-Scholes (C++ High Precision) + {req.greeks_method.title()} Greeks" if CPP_AVAILABLE else f"Black-Scholes (Numba Optimized) + {req.greeks_method.title()} Greeks"
    result = {"price": price, "greeks": greeks, "model": model_name}
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 3600, json.dumps(result))
        except:
            pass
        
    return result

@app.post("/price/binomial")
def price_binomial_endpoint(req: BinomialPricingRequest):
    cache_key = get_cache_key("binomial_v2", req.dict())
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except:
            pass

    opt_val = 1 if req.option_type == "call" else -1
    price = binomial_tree_pricing(req.S, req.K, req.T, req.r, req.sigma, opt_val, req.steps)
    
    model_name = "Binomial Tree CRR (C++ Optimized)" if CPP_AVAILABLE else "Binomial Tree CRR (Numba Optimized)"
    result = {"price": price, "steps": req.steps, "model": model_name}
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 3600, json.dumps(result))
        except:
            pass
        
    return result

@app.post("/price/monte-carlo")
def price_monte_carlo_endpoint(req: MonteCarloPricingRequest):
    cache_key = get_cache_key("mc_v2", req.dict())
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except:
            pass

    opt_val = 1 if req.option_type == "call" else -1
    price = monte_carlo_pricing(req.S, req.K, req.T, req.r, req.sigma, opt_val, req.simulations)
    
    model_name = "Monte Carlo (C++ Multi-threaded)" if CPP_AVAILABLE else "Monte Carlo (Numba Optimized)"
    result = {"price": price, "simulations": req.simulations, "model": model_name}
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 3600, json.dumps(result))
        except:
            pass
        
    return result

# ==================== RISK ENDPOINTS ====================

@app.post("/risk/var")
def risk_var_endpoint(req: VarRequest):
    # Cache VaR calculation
    cache_key = get_cache_key("var_v2", req.dict())
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except:
            pass

    portfolio_dicts = [item.dict() for item in req.portfolio]
    res = calculate_var(portfolio_dicts, req.confidence_level, req.time_horizon_days, req.method)
    
    result = {
        **res,
        "confidence_level": req.confidence_level, 
        "time_horizon_days": req.time_horizon_days,
        "method": req.method
    }
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 300, json.dumps(result)) # 5 min cache
        except:
            pass
            
    return result

@app.post("/risk/stress")
def risk_stress_endpoint(req: StressTestRequest):
    portfolio_dicts = [item.dict() for item in req.portfolio]
    scenario_dicts = [s.dict() for s in req.scenarios]
    results = run_stress_test(portfolio_dicts, scenario_dicts)
    return {"results": results}

@app.post("/risk/greeks")
def risk_greeks_endpoint(portfolio: list[RiskPortfolioItem]):
    portfolio_dicts = [item.dict() for item in portfolio]
    
    # Filter for options
    options = [p for p in portfolio_dicts if p.get('type') == 'option']
    greeks = calculate_portfolio_greeks(options)
    return {"greeks": greeks}


# ==================== ADVANCED ANALYTICS ====================

@app.post("/analytics/horizon-projection", response_model=ForwardSimulationResponse)
def horizon_projection(req: ForwardSimulationRequest):
    """
    Projects the risk and potential reward for a specific planned trade 
    over a future time horizon using Monte Carlo simulations.
    """
    # Fetch current market state
    mkt = get_cached_market_data(req.symbol)
    S = mkt.get("price", 0.0)
    vol = mkt.get("volatility", 0.2)
    
    if S == 0:
        raise HTTPException(status_code=404, detail="Market data unavailable for this symbol")

    # Time configuration (Horizon in trading days)
    dt = req.horizon_days / 252.0
    sims = req.simulations
    r = 0.05 

    # Generate ending price distribution (Geometric Brownian Motion)
    mu = r # Assuming drift equals risk-free rate for simulation
    epsilon = np.random.standard_normal(sims)
    ST = S * np.exp((mu - 0.5 * vol**2) * dt + vol * np.sqrt(dt) * epsilon)
    
    # Calculate PnL distribution
    # If Buy: PnL = (S_future - S_now) * qty
    # If Sell: PnL = (S_now - S_future) * qty
    mult = 1 if req.transaction_type == "buy" else -1
    pnls = (ST - S) * req.quantity * mult
    
    # Extraction
    projected_pnl = float(np.mean(pnls))
    win_probability = float(np.sum(pnls > 0) / sims)
    # 95% Confidence VaR for this specific simulation
    risk_var = float(max(0, -np.percentile(pnls, 5)))
    
    # Sample distribution for frontend visualization
    # Filter out extreme outliers for cleaner charts
    p_min, p_max = np.percentile(pnls, [1, 99])
    filtered_pnls = pnls[(pnls >= p_min) & (pnls <= p_max)]
    dist_sample = filtered_pnls[::max(1, len(filtered_pnls)//50)].tolist()

    return ForwardSimulationResponse(
        symbol=req.symbol,
        horizon_days=req.horizon_days,
        projected_pnl=projected_pnl,
        risk_var=risk_var,
        win_probability=win_probability,
        distribution=dist_sample,
        expected_price=float(np.mean(ST)),
        current_price=S
    )


# ==================== WEBSOCKET ENDPOINT ====================

@app.websocket("/ws/market-data")
async def websocket_market_data(websocket: WebSocket):
    """
    WebSocket endpoint for real-time market data streaming
    """
    await manager.connect(websocket)
    
    try:
        while True:
            # Receive messages from client
            data = await websocket.receive_json()
            
            action = data.get("action")
            symbols = data.get("symbols", [])
            
            if action == "subscribe":
                await manager.subscribe(websocket, symbols)
                await websocket.send_json({
                    "type": "subscription_confirmed",
                    "symbols": symbols
                })
            
            elif action == "unsubscribe":
                await manager.unsubscribe(websocket, symbols)
                await websocket.send_json({
                    "type": "unsubscription_confirmed",
                    "symbols": symbols
                })
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)
