from pydantic import BaseModel, EmailStr
from typing import Optional, List, Literal
from datetime import datetime

# ==================== AUTH SCHEMAS ====================
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    cash_balance: float
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# ==================== PORTFOLIO SCHEMAS ====================
class PortfolioItem(BaseModel):
    id: int
    symbol: str
    option_type: str
    strike: Optional[float]
    expiry: Optional[str]
    quantity: int
    avg_price: float
    current_price: Optional[float] = None
    pnl: Optional[float] = None
    volatility: Optional[float] = None
    delta: Optional[float] = None
    gamma: Optional[float] = None
    theta: Optional[float] = None
    vega: Optional[float] = None
    rho: Optional[float] = None
    
    class Config:
        from_attributes = True

class PortfolioPerformance(BaseModel):
    total_value: float
    cash_balance: float
    invested_value: float
    total_pnl: float
    pnl_percent: float
    positions_count: int

class PortfolioHistory(BaseModel):
    timestamp: datetime
    total_value: float
    pnl: float

# ==================== TRADING SCHEMAS ====================
class TransactionCreate(BaseModel):
    symbol: str
    transaction_type: str  # 'buy' or 'sell'
    option_type: str  # 'call', 'put', or 'stock'
    strike: Optional[float] = None
    expiry: Optional[str] = None
    quantity: int
    price: float

class TransactionResponse(BaseModel):
    id: int
    symbol: str
    transaction_type: str
    option_type: str
    strike: Optional[float]
    expiry: Optional[str]
    quantity: int
    price: float
    total_amount: float
    timestamp: datetime
    
    class Config:
        from_attributes = True

# ==================== WATCHLIST & ALERTS ====================
class WatchlistCreate(BaseModel):
    symbol: str
    notes: Optional[str] = None

class WatchlistItem(BaseModel):
    id: int
    symbol: str
    notes: Optional[str]
    created_at: datetime
    current_price: Optional[float] = None
    change_percent: Optional[float] = None
    
    class Config:
        from_attributes = True

class AlertCreate(BaseModel):
    symbol: str
    alert_type: str  # 'above' or 'below'
    target_price: float

class AlertResponse(BaseModel):
    id: int
    symbol: str
    alert_type: str
    target_price: float
    is_active: bool
    triggered: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# ==================== RISK & PRICING SCHEMAS ====================
class OptionPricingRequest(BaseModel):
    S: float
    K: float
    T: float
    r: float
    sigma: float
    option_type: Literal["call", "put"] = "call"
    greeks_method: Literal["analytical", "finite_difference"] = "analytical"

class BinomialPricingRequest(OptionPricingRequest):
    steps: int = 100

class MonteCarloPricingRequest(OptionPricingRequest):
    simulations: int = 10000

class RiskPortfolioItem(BaseModel):
    symbol: str
    position: float  # Quantity
    current_price: float
    volatility: float
    type: Literal["stock", "option"] = "stock"
    strike: Optional[float] = None
    time_to_expiry_years: Optional[float] = None
    option_type: Optional[Literal["call", "put"]] = None
    market_price: Optional[float] = None

class VarRequest(BaseModel):
    portfolio: List[RiskPortfolioItem]
    confidence_level: float = 0.95
    time_horizon_days: int = 1
    method: Literal["param", "monte_carlo", "full_revaluation"] = "param"
    greeks_method: Literal["analytical", "finite_difference"] = "analytical"

class Scenario(BaseModel):
    name: str
    shock_spot: float = 0.0
    shock_vol: float = 0.0
    shock_r: float = 0.0

class StressTestRequest(BaseModel):
    portfolio: List[RiskPortfolioItem]
    scenarios: List[Scenario]

# ==================== MARKET DATA SCHEMAS ====================
class StockPrice(BaseModel):
    symbol: str
    current_price: float
    change: float
    change_percent: float

class HistoricalData(BaseModel):
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: int

# ==================== SIMULATION SCHEMAS ====================
class ForwardSimulationRequest(BaseModel):
    symbol: str
    quantity: int
    transaction_type: Literal["buy", "sell"]
    horizon_days: int = 30
    simulations: int = 5000

class ForwardSimulationResponse(BaseModel):
    symbol: str
    horizon_days: int
    projected_pnl: float
    risk_var: float
    win_probability: float
    distribution: List[float]
    expected_price: float
    current_price: float

