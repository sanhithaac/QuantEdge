import numpy as np
from numba import jit, njit, prange
from datetime import datetime
import math
import logging

# Try to import C++ extension
try:
    from app import quant_pricing
    CPP_AVAILABLE = True
except ImportError:
    try:
        import quant_pricing
        CPP_AVAILABLE = True
    except ImportError:
        CPP_AVAILABLE = False
        logging.warning("C++ Pricing Extension not found. Falling back to Numba.")

# ----------------- Helper Functions (JIT) -----------------
@njit(fastmath=True)
def norm_cdf(x):
    """Cumulative distribution function for the standard normal distribution"""
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

@njit(fastmath=True)
def norm_pdf(x):
    """Probability density function for the standard normal distribution"""
    return (1.0 / math.sqrt(2.0 * math.pi)) * math.exp(-0.5 * x * x)

def calculate_time_to_expiry(expiry: str) -> float:
    today = datetime.utcnow()
    try:
        expiry_date = datetime.strptime(expiry, "%Y-%m-%d")
    except ValueError:
        return 0.0 # Handle invalid dates gracefully
    
    delta = expiry_date - today
    T = delta.days / 365.0
    return max(T, 0.0001)  # Avoid division by zero

# ----------------- Black-Scholes Model (Numba) -----------------
@njit(fastmath=True)
def _black_scholes_jit(S, K, T, r, sigma, option_type_val):
    # option_type_val: 1 for call, -1 for put
    
    d1 = (np.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * np.sqrt(T))
    d2 = d1 - sigma * np.sqrt(T)
    
    cdf_d1 = norm_cdf(d1)
    cdf_d2 = norm_cdf(d2)
    
    if option_type_val == 1: # Call
        price = S * cdf_d1 - K * np.exp(-r * T) * cdf_d2
    else: # Put
        price = K * np.exp(-r * T) * (1.0 - cdf_d2) - S * (1.0 - cdf_d1)
        
    return price

def black_scholes(S, K, T, r, sigma, option_type="call"):
    if CPP_AVAILABLE:
        try:
            return quant_pricing.black_scholes(S, K, T, r, sigma, option_type.lower())
        except Exception as e:
            logging.error(f"C++ Black-Scholes failed: {e}")
    
    opt_val = 1 if option_type.lower() == "call" else -1
    return _black_scholes_jit(S, K, T, r, sigma, opt_val)

# ----------------- Binomial Tree (CRR) -----------------
@njit(fastmath=True)
def _binomial_tree_jit(S, K, T, r, sigma, option_type_val, steps=100):
    dt = T / steps
    u = np.exp(sigma * np.sqrt(dt))
    d = 1 / u
    p = (np.exp(r * dt) - d) / (u - d)
    
    prices = np.zeros(steps + 1)
    for i in range(steps + 1):
        prices[i] = S * (u ** (steps - i)) * (d ** i)
        
    values = np.zeros(steps + 1)
    for i in range(steps + 1):
        if option_type_val == 1: # Call
            values[i] = max(0.0, prices[i] - K)
        else: # Put
            values[i] = max(0.0, K - prices[i])
            
    discount = np.exp(-r * dt)
    for j in range(steps - 1, -1, -1):
        for i in range(j + 1):
            values[i] = discount * (p * values[i] + (1 - p) * values[i+1])
            
    return values[0]

def binomial_tree_pricing(S, K, T, r, sigma, option_type_val, steps=100):
    if CPP_AVAILABLE:
        try:
            opt_type = "call" if option_type_val == 1 else "put"
            return quant_pricing.binomial_tree(S, K, T, r, sigma, opt_type, steps)
        except Exception as e:
            logging.error(f"C++ Binomial Tree failed: {e}")
            
    return _binomial_tree_jit(S, K, T, r, sigma, option_type_val, steps)

# ----------------- Monte Carlo Simulation -----------------
@njit(parallel=True, fastmath=True)
def _monte_carlo_jit(S, K, T, r, sigma, option_type_val, num_simulations=100000):
    nudt = (r - 0.5 * sigma**2) * T
    sidt = sigma * np.sqrt(T)
    sum_payoffs = 0.0
    
    for i in prange(num_simulations):
        epsilon = np.random.standard_normal()
        ST = S * np.exp(nudt + sidt * epsilon)
        
        if option_type_val == 1: # Call
            payoff = max(0.0, ST - K)
        else: # Put
            payoff = max(0.0, K - ST)
            
        sum_payoffs += payoff
        
    return np.exp(-r * T) * (sum_payoffs / num_simulations)

def monte_carlo_pricing(S, K, T, r, sigma, option_type_val, num_simulations=100000):
    if CPP_AVAILABLE:
        try:
            opt_type = "call" if option_type_val == 1 else "put"
            return quant_pricing.monte_carlo(S, K, T, r, sigma, opt_type, num_simulations)
        except Exception as e:
            logging.error(f"C++ Monte Carlo failed: {e}")
            
    return _monte_carlo_jit(S, K, T, r, sigma, option_type_val, num_simulations)

# ----------------- Analytical Greeks (Numba) -----------------
@njit(fastmath=True)
def _greeks_analytical_jit(S, K, T, r, sigma, option_type_val):
    d1 = (np.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * np.sqrt(T))
    d2 = d1 - sigma * np.sqrt(T)
    
    cdf_d1 = norm_cdf(d1)
    cdf_d2 = norm_cdf(d2)
    pdf_d1 = norm_pdf(d1)
    
    # Common Greeks
    gamma = pdf_d1 / (S * sigma * np.sqrt(T))
    vega = S * np.sqrt(T) * pdf_d1 * 0.01  # Show for 1% change
    
    if option_type_val == 1: # Call
        delta = cdf_d1
        theta = (- (S * sigma * pdf_d1) / (2 * np.sqrt(T)) 
                 - r * K * np.exp(-r * T) * cdf_d2) / 365.0
        rho = K * T * np.exp(-r * T) * cdf_d2 * 0.01 # Show for 1% change
    else: # Put
        delta = cdf_d1 - 1.0
        theta = (- (S * sigma * pdf_d1) / (2 * np.sqrt(T)) 
                 + r * K * np.exp(-r * T) * norm_cdf(-d2)) / 365.0
        rho = -K * T * np.exp(-r * T) * norm_cdf(-d2) * 0.01 # Show for 1% change
        
    return delta, gamma, theta, vega, rho

# ----------------- Finite Difference Greeks (Numba) -----------------
@njit(fastmath=True)
def _greeks_finite_difference_jit(S, K, T, r, sigma, option_type_val):
    # Perturbations
    ds = S * 0.01
    dt = 1.0 / 365.0
    dv = 0.01
    dr = 0.0001
    
    # Base Price
    p = _black_scholes_jit(S, K, T, r, sigma, option_type_val)
    
    # Delta & Gamma (Central Difference)
    p_up = _black_scholes_jit(S + ds, K, T, r, sigma, option_type_val)
    p_down = _black_scholes_jit(S - ds, K, T, r, sigma, option_type_val)
    
    delta = (p_up - p_down) / (2 * ds)
    gamma = (p_up - 2 * p + p_down) / (ds ** 2)
    
    # Theta (Forward Difference on time - note: time decreases as we approach expiry, so we look at T-dt)
    # Actually, T is time TO expiry. So waiting one day means T becomes T-dt.
    p_t = _black_scholes_jit(S, K, T - dt, r, sigma, option_type_val)
    theta = p_t - p # Change in price for 1 day passage of time
    
    # Vega (Central Difference ?? Limit to +dv for simpler approximation)
    p_v_up = _black_scholes_jit(S, K, T, r, sigma + dv, option_type_val)
    vega = (p_v_up - p) # Normalized to 1% move if dv=0.01
    
    # Rho
    p_r_up = _black_scholes_jit(S, K, T, r + 0.01, sigma, option_type_val)
    rho = (p_r_up - p) # Normalized to 1% move
    
    return delta, gamma, theta, vega, rho

def calculate_greeks(S, K, T, r, sigma, option_type="call", method="analytical"):
    if CPP_AVAILABLE and method == "analytical":
        try:
            g = quant_pricing.calculate_greeks(S, K, T, r, sigma, option_type.lower())
            return {
                "delta": float(g.delta),
                "gamma": float(g.gamma),
                "theta": float(g.theta),
                "vega": float(g.vega),
                "rho": float(g.rho)
            }
        except Exception as e:
            logging.error(f"C++ Greeks failed: {e}")

    opt_val = 1 if option_type.lower() == "call" else -1
    
    if method == "finite_difference":
        d, g, t, v, rho = _greeks_finite_difference_jit(S, K, T, r, sigma, opt_val)
    else:
        d, g, t, v, rho = _greeks_analytical_jit(S, K, T, r, sigma, opt_val)
    
    return {
        "delta": float(d),
        "gamma": float(g),
        "theta": float(t),
        "vega": float(v),
        "rho": float(rho)
    }