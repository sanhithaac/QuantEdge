import numpy as np
from app.pricing import black_scholes, _black_scholes_jit, calculate_time_to_expiry
from numba import njit, prange
import math

# ----------------- Value at Risk (VaR) -----------------
def calculate_var(portfolio, confidence_level=0.95, time_horizon=1, method="param"):
    """
    Calculate VaR using specified method.
    Methods:
    - 'param': Parametric (Delta-Normal) - Fast, assumes linearity
    - 'monte_carlo': Monte Carlo simulation of returns (Geometric Brownian Motion)
    - 'historical': Historical Simulation (not implemented yet, requires substantial data)
    - 'full_revaluation': Monte Carlo with Full Repricing of options (Most accurate for options)
    """
    if method == "param":
        var_data = _parametric_var(portfolio, confidence_level, time_horizon)
        return {"VaR": var_data, "distribution": [], "method": "Parametric"}
    
    elif method == "monte_carlo":
        var, dist = _monte_carlo_var(portfolio, confidence_level, time_horizon)
        return {"VaR": var, "distribution": dist, "method": "Monte Carlo (Log-Normal)"}
    
    elif method == "full_revaluation":
        var, dist = _full_revaluation_var(portfolio, confidence_level, time_horizon)
        return {"VaR": var, "distribution": dist, "method": "Full Revaluation (Numba)"}
        
    return {"VaR": 0.0, "distribution": [], "method": "Unknown"}

def _parametric_var(portfolio, confidence_level, time_horizon_days):
    """
    Parametric VaR (Delta-Normal)
    VaR = Position * Price * Volatility * Z_score * sqrt(Time)
    """
    total_var = 0.0
    from scipy.stats import norm
    z_score = norm.ppf(confidence_level)
    
    for asset in portfolio:
        position_value = asset['position'] * asset['current_price']
        vol = asset['volatility']
        
        # 1-day VaR
        asset_var = abs(position_value) * vol * z_score * np.sqrt(time_horizon_days/252.0)
        total_var += asset_var 
        
    return total_var

def _monte_carlo_var(portfolio, confidence_level, time_horizon_days, simulations=10000):
    final_pnls = np.zeros(simulations)
    dt = time_horizon_days / 252.0
    
    for asset in portfolio:
        S = asset['current_price']
        sigma = asset['volatility']
        mu = 0.0 
        qty = asset['position']
        
        # Simulate returns
        returns = np.random.normal((mu - 0.5 * sigma**2) * dt, sigma * np.sqrt(dt), simulations)
        ST = S * np.exp(returns)
        
        # Linear PnL approximation
        pnl = (ST - S) * qty
        final_pnls += pnl
        
    var_percentile = (1 - confidence_level) * 100
    var = -np.percentile(final_pnls, var_percentile)
    
    # Downsample distribution for frontend
    dist_sample = final_pnls[::100].tolist() if simulations > 100 else final_pnls.tolist()
    
    return max(var, 0.0), dist_sample

def _full_revaluation_var(portfolio, confidence_level, time_horizon_days, simulations=10000):
    """
    Full Revaluation VaR using Numba-optimized Black-Scholes for options.
    """
    final_pnls = np.zeros(simulations)
    dt = time_horizon_days / 252.0
    
    for asset in portfolio:
        S = asset['current_price']
        sigma = asset['volatility']
        r = 0.05 # Assumption or fetch from market data
        qty = asset['position']
        
        # Generate random price paths (geometric brownian motion)
        # We can implement a simple JIT helper for this if needed, but numpy is fast enough for vectorization
        nudt = (r - 0.5 * sigma**2) * dt
        sidt = sigma * np.sqrt(dt)
        epsilon = np.random.standard_normal(simulations)
        ST = S * np.exp(nudt + sidt * epsilon)
        
        if asset.get('option_type') in ['call', 'put']:
            # It's an option, we must reprice it at time T+dt
            K = asset['strike']
            # Time to expiry decreases by dt
            T_new = max(asset['time_to_expiry_years'] - dt, 0.0001)
            opt_val = 1 if asset['option_type'] == 'call' else -1
            
            # Use Numba-optimized pricing function vectorized? 
            # generic Numba function is scalar, let's wrap or loop efficiently or use a vectorized helper
            current_price_market = asset['current_price'] # Or theoretical price
            
            # Calculate PnL = Price(ST, T-dt) - Price(S, T)
            # We need to parallelize this potentially. 
            # For simplicity in Python, we can specific loop JIT.
            
            pnls = _calculate_option_pnl_jit(
                S, ST, K, asset['time_to_expiry_years'], T_new, r, sigma, opt_val, simulations
            )
            final_pnls += pnls * qty
            
        else:
            # Linear asset
            pnl = (ST - S) * qty
            final_pnls += pnl
            
    var_percentile = (1 - confidence_level) * 100
    var = -np.percentile(final_pnls, var_percentile)
    
    dist_sample = final_pnls[::100].tolist() if simulations > 100 else final_pnls.tolist()
    return max(var, 0.0), dist_sample

@njit(parallel=True, fastmath=True)
def _calculate_option_pnl_jit(S_initial, ST_array, K, T_initial, T_new, r, sigma, opt_val, n):
    pnls = np.zeros(n)
    
    # Initial theoretically
    # price_initial = _black_scholes_jit(S_initial, K, T_initial, r, sigma, opt_val) 
    # Use 0 for relative PnL if we assume market price matches, or reprice both. 
    # Let's reprice both for consistency.
    price_initial = _black_scholes_jit(S_initial, K, T_initial, r, sigma, opt_val)
    
    for i in prange(n):
        price_final = _black_scholes_jit(ST_array[i], K, T_new, r, sigma, opt_val)
        pnls[i] = price_final - price_initial
        
    return pnls

# ----------------- Stress Testing -----------------
def run_stress_test(portfolio, scenarios):
    """
    scenarios: List of dicts {"name": "Crash", "shock_spot": -0.10, "shock_vol": 0.20, "shock_r": 0.01}
    """
    results = []
    
    for scenario in scenarios:
        shock_spot = scenario.get("shock_spot", 0.0)
        shock_vol = scenario.get("shock_vol", 0.0)
        shock_r = scenario.get("shock_r", 0.0)
        
        scenario_pnl = 0.0
        
        for asset in portfolio:
            S_old = asset['current_price']
            S_new = S_old * (1 + shock_spot)
            vol_new = asset['volatility'] * (1 + shock_vol)
            r = 0.05
            r_new = r + shock_r # Baseline r=0.05
            qty = asset['position']
            
            if asset.get('option_type') in ['call', 'put']:
                 # Re-calculate option price
                 # We need T_expiry
                 T = asset.get('time_to_expiry_years', 0.5) 
                 
                 price_old = black_scholes(S_old, asset['strike'], T, r, asset['volatility'], asset['option_type'])
                 price_new = black_scholes(S_new, asset['strike'], T, r_new, vol_new, asset['option_type'])
                 
                 pnl = (price_new - price_old) * qty
            else:
                pnl = (S_new - S_old) * qty
                
            scenario_pnl += pnl
            
        results.append({
            "scenario": scenario["name"],
            "pnl": scenario_pnl
        })
        
    return results

# ----------------- Portfolio Greeks -----------------
def calculate_portfolio_greeks(portfolio_options):
    """
    Aggregates Greeks for a portfolio of options.
    """
    total_greeks = {"delta": 0, "gamma": 0, "theta": 0, "vega": 0, "rho": 0}
    
    from app.pricing import calculate_greeks
    
    for opt in portfolio_options:
        qty = opt['position']
        greeks = calculate_greeks(
            opt['current_price'],
            opt['strike'],
            opt['time_to_expiry_years'],
            0.05,
            opt['volatility'],
            opt['option_type'],
            method="analytical" # Default to analytical for speed on portfolio level
        )
        
        total_greeks["delta"] += greeks["delta"] * qty
        total_greeks["gamma"] += greeks["gamma"] * qty
        total_greeks["theta"] += greeks["theta"] * qty
        total_greeks["vega"] += greeks["vega"] * qty
        total_greeks["rho"] += greeks["rho"] * qty
        
    return total_greeks
