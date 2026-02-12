from sqlalchemy.orm import Session
from app.db_models import User, Portfolio, Transaction
from app.schemas import TransactionCreate
from datetime import datetime
from fastapi import HTTPException

def get_user_portfolio(db: Session, user_id: int):
    """Get all portfolio items for a user"""
    return db.query(Portfolio).filter(Portfolio.user_id == user_id).all()

def get_user_transactions(db: Session, user_id: int, limit: int = 50):
    """Get transaction history for a user"""
    return db.query(Transaction).filter(
        Transaction.user_id == user_id
    ).order_by(Transaction.timestamp.desc()).limit(limit).all()

def execute_trade(db: Session, user_id: int, trade: TransactionCreate):
    """Execute a buy or sell transaction"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    total_amount = trade.price * trade.quantity
    
    if trade.transaction_type == "buy":
        # Check if user has enough cash
        if user.cash_balance < total_amount:
            raise HTTPException(status_code=400, detail="Insufficient funds")
        
        # Deduct cash
        user.cash_balance -= total_amount
        
        # Add or update portfolio
        existing = db.query(Portfolio).filter(
            Portfolio.user_id == user_id,
            Portfolio.symbol == trade.symbol,
            Portfolio.option_type == trade.option_type,
            Portfolio.strike == trade.strike,
            Portfolio.expiry == trade.expiry
        ).first()
        
        if existing:
            # Update average price
            total_qty = existing.quantity + trade.quantity
            existing.avg_price = (
                (existing.avg_price * existing.quantity) + (trade.price * trade.quantity)
            ) / total_qty
            existing.quantity = total_qty
        else:
            # Create new portfolio item
            new_position = Portfolio(
                user_id=user_id,
                symbol=trade.symbol,
                option_type=trade.option_type,
                strike=trade.strike,
                expiry=trade.expiry,
                quantity=trade.quantity,
                avg_price=trade.price
            )
            db.add(new_position)
    
    elif trade.transaction_type == "sell":
        # Find existing position
        existing = db.query(Portfolio).filter(
            Portfolio.user_id == user_id,
            Portfolio.symbol == trade.symbol,
            Portfolio.option_type == trade.option_type,
            Portfolio.strike == trade.strike,
            Portfolio.expiry == trade.expiry
        ).first()
        
        if not existing or existing.quantity < trade.quantity:
            raise HTTPException(status_code=400, detail="Insufficient position to sell")
        
        # Add cash
        user.cash_balance += total_amount
        
        # Update portfolio
        existing.quantity -= trade.quantity
        if existing.quantity == 0:
            db.delete(existing)
    
    # Record transaction
    transaction = Transaction(
        user_id=user_id,
        symbol=trade.symbol,
        transaction_type=trade.transaction_type,
        option_type=trade.option_type,
        strike=trade.strike,
        expiry=trade.expiry,
        quantity=trade.quantity,
        price=trade.price,
        total_amount=total_amount
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction

def calculate_portfolio_value(db: Session, user_id: int, current_prices: dict):
    """Calculate total portfolio value"""
    portfolio = get_user_portfolio(db, user_id)
    total_value = 0.0
    
    for item in portfolio:
        current_price = current_prices.get(item.symbol, item.avg_price)
        total_value += current_price * item.quantity
    
    return total_value
