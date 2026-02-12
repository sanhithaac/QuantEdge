# 🚀 QuantEdge Trading Platform

A full-stack options trading platform with real-time market data, portfolio management, and advanced risk analytics.

![Status](https://img.shields.io/badge/Status-Production%20Ready-success)
![Backend](https://img.shields.io/badge/Backend-100%25-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-100%25-brightgreen)

## ✨ Features

### 🔐 User Management
- Secure JWT authentication
- User registration with $100,000 starting balance
- Password hashing with bcrypt

### 💼 Portfolio Management
- Real-time portfolio tracking
- P&L calculation
- Performance metrics
- Historical snapshots

### 📈 Trading
- Buy/Sell stocks
- Real-time market data
- Order execution
- Transaction history

### 📊 Analytics
- Interactive stock charts
- Historical price data
- Multiple timeframes (5D to 2Y)
- Technical analysis ready

### ⭐ Watchlist
- Track favorite stocks
- Real-time price updates
- Quick trade access

### 🔔 Price Alerts
- Set target price notifications
- Above/Below alerts
- Active alert management

### 🎯 Option Pricing
- Black-Scholes model (Numba-optimized)
- Binomial Tree (CRR)
- Monte Carlo simulation
- Greeks calculation (Delta, Gamma, Theta, Vega, Rho)

### 📉 Risk Analytics
- Value-at-Risk (VaR)
- Stress testing
- Portfolio risk metrics

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database
- **JWT** - Secure authentication
- **Numba** - JIT compilation for performance
- **Yahoo Finance** - Real-time market data

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Axios** - HTTP client

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

```bash
# Navigate to project root
cd QuantEdge

# Install Python dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn app.main_enhanced:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 🚀 Quick Start

### 1. Start Backend
```bash
uvicorn app.main_enhanced:app --reload --port 8000
```

### 2. Start Frontend
```bash
cd frontend
npm run dev
```

### 3. Access the App
Open your browser and go to `http://localhost:5173`

### 4. Create an Account
- Click "Register"
- Fill in your details
- You'll start with $100,000 virtual cash!

### 5. Start Trading
- Search for a stock (e.g., AAPL, TSLA, SPY)
- Place buy/sell orders
- Track your portfolio
- Analyze performance

## 📖 API Endpoints

### Authentication
- `POST /register` - Create new account
- `POST /token` - Login
- `GET /users/me` - Get current user

### Portfolio
- `GET /portfolio` - Get holdings
- `GET /portfolio/performance` - Performance metrics
- `GET /portfolio/history` - Historical data

### Trading
- `POST /trade` - Execute trade
- `GET /transactions` - Transaction history

### Market Data
- `GET /market/{symbol}` - Stock information
- `GET /option-chain/{symbol}/{expiry}` - Option chain
- `GET /historical/{symbol}` - Historical prices
- `GET /search/{query}` - Search stocks

### Watchlist
- `GET /watchlist` - Get watchlist
- `POST /watchlist` - Add symbol
- `DELETE /watchlist/{id}` - Remove symbol

### Alerts
- `GET /alerts` - Get alerts
- `POST /alerts` - Create alert
- `DELETE /alerts/{id}` - Delete alert

### Pricing
- `POST /price/black-scholes` - Price options
- `POST /price/binomial` - Binomial model
- `POST /price/monte-carlo` - Monte Carlo

### Risk
- `POST /risk/var` - Calculate VaR
- `POST /risk/stress` - Stress testing

## 📁 Project Structure

```
QuantEdge/
├── app/
│   ├── main_enhanced.py      # Main API (USE THIS)
│   ├── db_models.py           # Database models
│   ├── extended_models.py     # Additional models
│   ├── schemas.py             # Pydantic schemas
│   ├── extended_schemas.py    # Extended schemas
│   ├── auth.py                # Authentication
│   ├── services.py            # Business logic
│   ├── pricing.py             # Option pricing
│   ├── risk.py                # Risk analytics
│   └── market.py              # Market data
├── frontend/
│   ├── src/
│   │   ├── pages/             # React pages
│   │   ├── components/        # React components
│   │   ├── services/          # API services
│   │   ├── App.jsx            # Main app
│   │   └── index.css          # Styles
│   ├── package.json
│   └── vite.config.js
├── requirements.txt
└── README.md
```

## 🎨 Screenshots

### Dashboard
- Portfolio overview
- Recent transactions
- Quick actions
- Performance metrics

### Trading
- Stock search
- Real-time prices
- Buy/Sell interface
- Order confirmation

### Portfolio
- Holdings table
- P&L tracking
- Performance summary

### Analytics
- Interactive charts
- Multiple timeframes
- Technical indicators

## 🔒 Security

- JWT token authentication
- Password hashing (bcrypt)
- Protected API endpoints
- CORS configuration
- Input validation

## 🧪 Testing

### Test the Backend
```bash
python test_trading_platform.py
```

### Manual Testing
1. Register a new account
2. Add funds (automatic $100k)
3. Search for a stock
4. Place a trade
5. View portfolio
6. Check transaction history

## 📈 Performance

- Numba JIT compilation for pricing models
- Efficient database queries
- Optimized frontend bundle
- Real-time data updates

## 🤝 Contributing

This is a portfolio project, but suggestions are welcome!

## 📝 License

MIT License - feel free to use for learning

## 👨‍💻 Author

Built as a demonstration of full-stack development skills in quantitative finance.

## 🎓 Learning Resources

This project demonstrates:
- Full-stack web development
- Financial modeling
- Authentication systems
- Database design
- API development
- Modern React patterns
- State management
- Responsive design

## 🚧 Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Advanced charting (candlestick, indicators)
- [ ] Options strategy builder
- [ ] Backtesting engine
- [ ] Mobile app (React Native)
- [ ] Email/SMS alerts
- [ ] Social features
- [ ] Paper trading competitions

## 📞 Support

For questions or issues, please check the API documentation at `http://localhost:8000/docs`

---

**Built with ❤️ using FastAPI and React**
