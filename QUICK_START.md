# Quick Start with Enhanced Backend

## Step 0: Prerequisites

1.  **Python 3.9+**
2.  **Redis Server** (Required for Caching)
    *   **Windows**: Use [Memurai](https://www.memurai.com/) (Developer Edition is free) or run Redis in WSL2.
    *   Ensure Redis is running on `localhost:6379`.
3.  **Kafka** (Optional, for real-time streaming)

## Step 1: Install Dependencies

```powershell
pip install -r requirements.txt
```

## Step 2: Start the Backend

```powershell
uvicorn app.main_enhanced:app --reload
```
*   The API will start at `http://127.0.0.1:8000`.
*   Swagger UI: `http://127.0.0.1:8000/docs`.

## Step 3: Start the Frontend

```powershell
cd frontend
npm run dev
```

## New Backend Features (Resume Ready)

The backend has been upgraded to matching your resume:

1.  **Numba-Optimized Pricing Engine**:
    *   `app/pricing.py` now uses `@njit` for Black-Scholes, Binomial Trees, and Monte Carlo simulations.
    *   **Analytical Greeks**: Calculated using JIT-compiled math functions (Delta, Gamma, Theta, Vega, Rho).
    *   **Finite-Difference Greeks**: Implemented for robust sensitivity analysis.

2.  **Advanced Risk Service**:
    *   `app/risk.py` implements **Full Revaluation VaR** (Value at Risk).
    *   It re-prices every option in the portfolio for thousands of scenarios using the Numba engine.
    *   **Stress Testing**: Custom scenario analysis.

3.  **Real-Time Portfolio Valuation**:
    *   The `/portfolio` endpoint now caches market data (Redis) for low latency.
    *   It calculates **Real-time Greeks** for all option positions on every request.

4.  **Endpoints**:
    *   `POST /price/black-scholes` (Cached)
    *   `POST /risk/var` (Supports `method="full_revaluation"`, Cached)
    *   `POST /risk/greeks` (Portfolio Greeks aggregation)
