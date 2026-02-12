from app.db_models import SessionLocal, User, init_db
from app.auth import get_password_hash

def setup_demo_user():
    init_db()
    db = SessionLocal()
    user = db.query(User).filter(User.username == 'demo_trader').first()
    if not user:
        print("Creating demo_trader user...")
        user = User(
            username='demo_trader',
            email='demo@quantedge.com',
            hashed_password=get_password_hash('demo123'),
            full_name='Demo Trader',
            cash_balance=100000.0,
            is_active=True
        )
        db.add(user)
        db.commit()
        print("Success: User 'demo_trader' created with password 'demo123'.")
    else:
        print("User 'demo_trader' already exists.")
    db.close()

if __name__ == "__main__":
    setup_demo_user()
