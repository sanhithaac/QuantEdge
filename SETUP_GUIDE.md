# QuantEdge Pro Trading Platform - Setup Guide

## 🚀 Architecture Overview

**QuantEdge** is an institutional-grade trading platform with:
- **Real-time streaming** via Apache Kafka
- **WebSocket connections** for live market data
- **C++ pricing engine** for high-performance calculations
- **Redis caching** for sub-millisecond response times
- **FastAPI backend** with async support
- **React frontend** with professional UI

---

## 📦 Tech Stack

### Backend
- **FastAPI** - High-performance async Python framework
- **Apache Kafka** - Distributed event streaming (real-time market data)
- **Redis** - In-memory caching layer
- **PostgreSQL/SQLite** - Relational database
- **C++/Pybind11** - Native pricing engine
- **WebSockets** - Real-time client communication

### Frontend
- **React** - Modern UI framework
- **Recharts** - Professional charting library
- **Tailwind CSS** - Utility-first styling
- **WebSocket API** - Live data streaming

---

## 🛠️ Installation Steps

### 1. Install Kafka (Required for real-time streaming)

**Windows:**
```powershell
# Download Kafka from https://kafka.apache.org/downloads
# Extract to C:\kafka

# Start Zookeeper (Terminal 1)
cd C:\kafka
.\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties

# Start Kafka Server (Terminal 2)
cd C:\kafka
.\bin\windows\kafka-server-start.bat .\config\server.properties

# Create topics (Terminal 3)
cd C:\kafka
.\bin\windows\kafka-topics.bat --create --topic market-data --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic trade-events --bootstrap-server localhost:9092
```

**Mac/Linux:**
```bash
# Install via Homebrew
brew install kafka

# Start services
brew services start zookeeper
brew services start kafka

# Create topics
kafka-topics --create --topic market-data --bootstrap-server localhost:9092
kafka-topics --create --topic trade-events --bootstrap-server localhost:9092
```

### 2. Install Redis

**Windows:**
```powershell
# Download from https://github.com/microsoftarchive/redis/releases
# Or use WSL: wsl --install
# Then: sudo apt-get install redis-server
```

**Mac:**
```bash
brew install redis
brew services start redis
```

### 3. Install Python Dependencies

```bash
cd QuantEdge
pip install -r requirements.txt
```

### 4. Compile C++ Pricing Engine

```bash
cd app/cpp_src
python build.py
```

### 5. Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

## 🎯 Running the Platform

### Terminal 1: Kafka Producer (Market Data Streamer)
```bash
cd QuantEdge
python -m app.kafka_producer
```

### Terminal 2: FastAPI Backend
```bash
cd QuantEdge
uvicorn app.main_enhanced:app --reload --host 0.0.0.0 --port 8000
```

### Terminal 3: React Frontend
```bash
cd frontend
npm run dev
```

---

## 🔥 Features

### Real-Time Streaming
- **Kafka** streams live market data for AAPL, TSLA, NVDA, SPY, QQQ, BTC-USD
- **WebSocket** connection broadcasts to all connected clients
- **Sub-second latency** for price updates

### Advanced Pricing
- **Black-Scholes** - European options pricing
- **Binomial Tree** - American options with early exercise
- **Monte Carlo** - Multi-threaded C++ simulation (10,000+ paths/sec)

### Risk Analytics
- **Value at Risk (VaR)** - Historical, Parametric, Monte Carlo methods
- **Stress Testing** - Custom scenario analysis
- **Portfolio Greeks** - Delta, Gamma, Vega, Theta, Rho

### Professional UI
- **Clean, modern design** inspired by Bloomberg Terminal
- **Real-time price updates** with WebSocket
- **Interactive charts** with Recharts
- **Responsive layout** for all screen sizes

---

## 📊 API Endpoints

### WebSocket
- `ws://localhost:8000/ws/market-data` - Real-time market data stream

### REST API
- `POST /api/token` - Authentication
- `GET /api/portfolio` - Get user portfolio
- `POST /api/trade` - Execute trade
- `GET /api/market/{symbol}` - Get stock data
- `POST /api/price/black-scholes` - Price options
- `POST /api/risk/var` - Calculate VaR

Full API docs: http://localhost:8000/docs

---

## 🎨 UI Features

### Dashboard
- Portfolio value with real-time updates
- Performance charts (1D, 1W, 1M, 3M, 1Y)
- Top holdings with live prices
- Live market feed (Kafka-powered)

### Trading
- Real-time quotes
- Order entry (Market, Limit, Stop)
- Position management

### Pricing Engine
- Interactive options calculator
- Greeks visualization
- Model comparison (BS, Binomial, MC)

### Risk Analytics
- VaR calculator
- Stress testing
- Portfolio risk metrics

---

## 🔧 Configuration

### Environment Variables
```bash
# .env file
REDIS_HOST=localhost
REDIS_PORT=6379
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
DATABASE_URL=sqlite:///./quantedge.db
SECRET_KEY=your-secret-key-here
```

### Kafka Topics
- `market-data` - Real-time stock quotes
- `trade-events` - Trade executions and updates

---

## 📈 Performance

- **C++ Engine**: 50,000+ option calculations/sec
- **Redis Cache**: <1ms response time
- **Kafka Throughput**: 10,000+ messages/sec
- **WebSocket Latency**: <100ms

---

## 🐛 Troubleshooting

### Kafka not connecting
```bash
# Check if Kafka is running
netstat -an | findstr 9092  # Windows
lsof -i :9092  # Mac/Linux
```

### WebSocket disconnects
- Ensure FastAPI is running
- Check browser console for errors
- Verify Kafka consumer is active

### C++ engine not loading
```bash
# Rebuild the module
cd app/cpp_src
python build.py --force
```

---

## 📚 Next Steps

1. **Add more symbols** to Kafka producer watchlist
2. **Customize UI** colors and layout
3. **Add alerts** for price movements
4. **Implement backtesting** module
5. **Deploy to cloud** (AWS, GCP, Azure)

---

## 🎓 Learning Resources

- [Kafka Documentation](https://kafka.apache.org/documentation/)
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [Options Pricing Theory](https://en.wikipedia.org/wiki/Black%E2%80%93Scholes_model)

---

**Built with ❤️ for professional traders**
