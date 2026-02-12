import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def audit_pricing():
    print("\n--- 🧮 AUDITING PRICING ENGINES ---")
    
    # Test Black-Scholes
    payload_bs = {
        "S": 100, "K": 100, "T": 1, "r": 0.05, "sigma": 0.2,
        "option_type": "call", "greeks_method": "analytical"
    }
    try:
        start = time.time()
        res = requests.post(f"{BASE_URL}/price/black-scholes", json=payload_bs)
        latency = (time.time() - start) * 1000
        if res.status_code == 200:
            data = res.json()
            print(f"✅ Black-Scholes: Price={data['price']:.4f} | Latency={latency:.2f}ms")
            print(f"   Model: {data['model']}")
            print(f"   Greeks: Delta={data['greeks']['delta']:.4f}, Gamma={data['greeks']['gamma']:.4f}")
        else:
            print(f"❌ Black-Scholes Failed: {res.text}")
    except Exception as e:
        print(f"❌ Black-Scholes Error: {e}")

    # Test Monte Carlo
    payload_mc = {
        "S": 100, "K": 100, "T": 1, "r": 0.05, "sigma": 0.2,
        "option_type": "call", "simulations": 100000
    }
    try:
        start = time.time()
        res = requests.post(f"{BASE_URL}/price/monte-carlo", json=payload_mc)
        latency = (time.time() - start) * 1000
        if res.status_code == 200:
            data = res.json()
            print(f"✅ Monte Carlo: Price={data['price']:.4f} | Latency={latency:.2f}ms")
            print(f"   Model: {data['model']}")
        else:
            print(f"❌ Monte Carlo Failed: {res.text}")
    except Exception as e:
        print(f"❌ Monte Carlo Error: {e}")

def audit_pnl_risk():
    print("\n--- 📈 AUDITING PNL & RISK ---")
    # Using the demo_trader login for portfolio tests
    try:
        login_res = requests.post(f"{BASE_URL}/token", data={"username": "demo_trader", "password": "demo123"})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Test Portfolio Performance (PnL)
        res = requests.get(f"{BASE_URL}/portfolio/performance", headers=headers)
        if res.status_code == 200:
            data = res.json()
            print(f"✅ PnL Engine: Total Value=${data['total_value']:.2f} | Total PnL=${data['total_pnl']:.2f}")
        else:
            print(f"❌ PnL Engine Failed: {res.text}")

        # Test VaR
        payload_var = {
            "portfolio": [{"symbol": "AAPL", "quantity": 10, "option_type": "stock", "avg_price": 180.0}],
            "confidence_level": 0.95,
            "time_horizon_days": 1,
            "method": "monte_carlo"
        }
        res = requests.post(f"{BASE_URL}/risk/var", json=payload_var, headers=headers)
        if res.status_code == 200:
            data = res.json()
            print(f"✅ VaR Engine: 1D 95% VaR=${data['var']:.2f} | Method={data['method']}")
        else:
            print(f"❌ VaR Engine Failed: {res.text}")

    except Exception as e:
        print(f"❌ Risk Audit Error: {e}")

if __name__ == "__main__":
    audit_pricing()
    audit_pnl_risk()
