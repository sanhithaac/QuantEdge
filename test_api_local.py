import requests
import json
import time

base_url = "http://127.0.0.1:8000"

def test_market_data():
    print(f"Testing GET {base_url}/market/AAPL ...", flush=True)
    start = time.time()
    try:
        response = requests.get(f"{base_url}/market/AAPL", timeout=10)
        end = time.time()
        print(f"Request took {end - start:.2f}s", flush=True)
        
        if response.status_code == 200:
            print("Success!", flush=True)
            print(json.dumps(response.json(), indent=2), flush=True)
        else:
            print(f"Failed with status {response.status_code}", flush=True)
            print(response.text, flush=True)
            
    except Exception as e:
        print(f"Error: {e}", flush=True)

if __name__ == "__main__":
    test_market_data()
