import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import plotly.express as px
import requests
from datetime import datetime, timedelta

# Page config
st.set_page_config(page_title="QuantEdge Analytics", layout="wide", initial_sidebar_state="expanded")

# Constants
API_BASE_URL = "http://localhost:8000"

# Title and Sidebar
st.title("📊 QuantEdge: Latency-Aware Risk Engine")
st.sidebar.header("Pricing Parameters")

# Sidebar inputs
symbol = st.sidebar.text_input("Ticker Symbol", value="AAPL")
S = st.sidebar.number_input("Spot Price (S)", value=150.0)
K = st.sidebar.number_input("Strike Price (K)", value=150.0)
T = st.sidebar.slider("Time to Expiry (Years)", 0.01, 2.0, 0.5)
r = st.sidebar.slider("Risk-Free Rate (r)", 0.0, 0.1, 0.05)
sigma = st.sidebar.slider("Volatility (σ)", 0.01, 1.0, 0.2)
option_type = st.sidebar.selectbox("Option Type", ["Call", "Put"]).lower()

# Pricing Section
st.header("🎯 Option Pricing & Greeks")

col1, col2, col3 = st.columns(3)

with col1:
    st.subheader("Black-Scholes (C++)")
    if st.button("Calculate BS"):
        try:
            res = requests.post(f"{API_BASE_URL}/price/black-scholes", json={
                "S": S, "K": K, "T": T, "r": r, "sigma": sigma, "option_type": option_type
            }, timeout=5).json()
            st.metric("Price", f"${res['price']:.4f}")
            st.info(f"Engine: {res['model']}")
            
            # Display Greeks
            g = res['greeks']
            g_df = pd.DataFrame([g])
            st.table(g_df)
        except Exception as e:
            st.error(f"Error: {e}")

with col2:
    st.subheader("Binomial Tree (C++)")
    steps = st.number_input("Steps", value=100, min_value=10, max_value=2000)
    if st.button("Calculate Binomial"):
        try:
            res = requests.post(f"{API_BASE_URL}/price/binomial", json={
                "S": S, "K": K, "T": T, "r": r, "sigma": sigma, "option_type": option_type, "steps": int(steps)
            }, timeout=5).json()
            st.metric("Price", f"${res['price']:.4f}")
            st.info(f"Engine: {res['model']}")
        except Exception as e:
            st.error(f"Error: {e}")

with col3:
    st.subheader("Monte Carlo (C++)")
    sims = st.number_input("Simulations", value=100000, step=10000)
    if st.button("Calculate MC"):
        try:
            res = requests.post(f"{API_BASE_URL}/price/monte-carlo", json={
                "S": S, "K": K, "T": T, "r": r, "sigma": sigma, "option_type": option_type, "simulations": int(sims)
            }, timeout=5).json()
            st.metric("Price", f"${res['price']:.4f}")
            st.info(f"Engine: {res['model']}")
        except Exception as e:
            st.error(f"Error: {e}")

# Visualizations
st.divider()
st.header("📈 Sensitivity Analysis (Greeks)")

# Generate sensitivity data
spot_range = np.linspace(S * 0.8, S * 1.2, 20)
results = []
for s_val in spot_range:
    # Use BS for quick Greeks visualization
    try:
        res = requests.post(f"{API_BASE_URL}/price/black-scholes", json={
            "S": s_val, "K": K, "T": T, "r": r, "sigma": sigma, "option_type": option_type
        }, timeout=5).json()
        results.append({
            "Spot": s_val,
            "Price": res['price'],
            "Delta": res['greeks']['delta'],
            "Gamma": res['greeks']['gamma'],
            "Vega": res['greeks']['vega']
        })
    except:
        break

if results:
    df_sens = pd.DataFrame(results)
    
    colA, colB = st.columns(2)
    with colA:
        fig_price = px.line(df_sens, x="Spot", y="Price", title="Option Price vs Spot")
        st.plotly_chart(fig_price, use_container_width=True)
    with colB:
        fig_delta = px.line(df_sens, x="Spot", y="Delta", title="Delta vs Spot")
        st.plotly_chart(fig_delta, use_container_width=True)

# Risk Management
st.divider()
st.header("🛡️ Portfolio Risk & VaR")

st.write("Current Portfolio Summary (Mocked for VaR Demo)")
portfolio_data = [
    {"symbol": "AAPL", "position": 100, "current_price": 150.0, "volatility": 0.25, "type": "stock"},
    {"symbol": "TSLA", "position": 50, "current_price": 200.0, "volatility": 0.40, "type": "stock"}
]

conf_level = st.slider("Confidence Level", 0.90, 0.99, 0.95)
horizon = st.slider("Time Horizon (Days)", 1, 30, 1)

if st.button("Calculate VaR"):
    try:
        res = requests.post(f"{API_BASE_URL}/risk/var", json={
            "portfolio": portfolio_data,
            "confidence_level": conf_level,
            "time_horizon_days": horizon,
            "method": "monte_carlo"
        }, timeout=10).json()
        
        st.error(f"Portfolio VaR ({conf_level*100}%): ${res['VaR']:.2f}")
        
        # PnL Distribution
        dist = res['distribution']
        fig_dist = px.histogram(dist, nbins=50, title=f"PnL Distribution ({horizon}-Day)")
        fig_dist.add_vline(x=-res['VaR'], line_dash="dash", line_color="red", annotation_text="VaR Threshold")
        st.plotly_chart(fig_dist, use_container_width=True)
    except Exception as e:
        st.error(f"Risk estimation error: {e}")

st.sidebar.markdown("---")
st.sidebar.info("QuantEdge Backend: FastAPI + C++ (pybind11)")
