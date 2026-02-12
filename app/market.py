import yfinance as yf
from fastapi import HTTPException

def get_stock_data(symbol: str):
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="2d")
        
        if hist.empty:
            raise HTTPException(status_code=404, detail=f"No market data found for {symbol}")
            
        current_price = float(hist["Close"].iloc[-1])
        change = 0.0
        change_percent = 0.0
        
        if len(hist) > 1:
            prev_price = float(hist["Close"].iloc[-2])
            change = current_price - prev_price
            change_percent = (change / prev_price) * 100
            
        expiries = ticker.options

        return {
            "symbol": symbol.upper(),
            "current_price": current_price,
            "change": change,
            "change_percent": change_percent,
            "available_expiries": expiries if expiries else []
        }
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=400, detail=str(e))

def get_option_chain(symbol: str, expiry: str):
    try:
        ticker = yf.Ticker(symbol)
        chain = ticker.option_chain(expiry)

        calls = chain.calls.fillna(0)
        puts = chain.puts.fillna(0)

        return {
            "calls": calls.to_dict(orient="records"),
            "puts": puts.to_dict(orient="records")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))