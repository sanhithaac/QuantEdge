const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve(__dirname, '../quantedge.db');
const db = new Database(dbPath);

// Initialize tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT,
    hashed_password TEXT,
    full_name TEXT,
    cash_balance REAL DEFAULT 100000.0
  );

  CREATE TABLE IF NOT EXISTS portfolio (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    symbol TEXT,
    option_type TEXT,
    strike REAL,
    expiry TEXT,
    quantity INTEGER,
    avg_price REAL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    symbol TEXT,
    transaction_type TEXT,
    quantity INTEGER,
    price REAL,
    total_amount REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS portfolio_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_value REAL,
    pnl REAL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

module.exports = db;
