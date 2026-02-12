import sys
import os

print("Step 1: Checking imports...")
try:
    from app.main_enhanced import app
    print("SUCCESS: app.main_enhanced imported successfully.")
except Exception as e:
    print(f"FAILURE: Could not import app.main_enhanced. Error: {e}")
    sys.exit(1)

print("Step 2: Checking database connection...")
try:
    from app.db_models import init_db
    init_db()
    print("SUCCESS: Database initialized.")
except Exception as e:
    print(f"FAILURE: Database init failed. Error: {e}")
    sys.exit(1)

print("Step 3: Checking Redis (Optional)...")
try:
    import redis
    r = redis.Redis(host='localhost', port=6379, socket_connect_timeout=1)
    r.ping()
    print("SUCCESS: Redis is running.")
except Exception as e:
    print(f"WARNING: Redis not available ({e}). App will run without caching.")

print("\nALL CHECKS PASSED. The backend code is valid.")
