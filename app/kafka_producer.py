"""
Kafka Producer for Real-Time Market Data Streaming
Streams live market data to Kafka topics for consumption by the frontend
"""
from kafka import KafkaProducer
from kafka.errors import KafkaError
import json
import yfinance as yf
import time
import logging
from datetime import datetime
from typing import List, Dict
import asyncio

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MarketDataStreamer:
    """
    Real-time market data streaming service using Kafka
    Publishes stock quotes, options data, and market events
    """
    
    def __init__(self, bootstrap_servers: List[str] = ['localhost:9092']):
        """Initialize Kafka producer with optimized settings"""
        try:
            self.producer = KafkaProducer(
                bootstrap_servers=bootstrap_servers,
                value_serializer=lambda v: json.dumps(v).encode('utf-8'),
                compression_type='gzip',
                linger_ms=10,  # Batch messages for 10ms
                batch_size=16384,  # 16KB batches
                acks='all',  # Wait for all replicas
                retries=3
            )
            logger.info("✅ Kafka Producer initialized successfully")
        except Exception as e:
            logger.error(f"❌ Failed to initialize Kafka Producer: {e}")
            self.producer = None
    
    def stream_market_data(self, symbols: List[str], topic: str = 'market-data'):
        """
        Stream real-time market data for given symbols
        
        Args:
            symbols: List of stock symbols to stream
            topic: Kafka topic name
        """
        if not self.producer:
            logger.error("Kafka producer not initialized")
            return
        
        logger.info(f"🚀 Starting market data stream for {len(symbols)} symbols")
        
        while True:
            try:
                for symbol in symbols:
                    # Fetch latest market data
                    ticker = yf.Ticker(symbol)
                    info = ticker.info
                    
                    # Prepare market data payload
                    market_data = {
                        'symbol': symbol,
                        'timestamp': datetime.now().isoformat(),
                        'price': info.get('currentPrice', 0),
                        'bid': info.get('bid', 0),
                        'ask': info.get('ask', 0),
                        'volume': info.get('volume', 0),
                        'change': info.get('regularMarketChange', 0),
                        'change_percent': info.get('regularMarketChangePercent', 0),
                        'day_high': info.get('dayHigh', 0),
                        'day_low': info.get('dayLow', 0),
                        'market_cap': info.get('marketCap', 0),
                    }
                    
                    # Send to Kafka
                    future = self.producer.send(topic, value=market_data)
                    
                    # Non-blocking callback
                    future.add_callback(self._on_send_success)
                    future.add_errback(self._on_send_error)
                
                # Flush to ensure delivery
                self.producer.flush()
                
                # Stream every 1 second (adjust for rate limiting)
                time.sleep(1)
                
            except KeyboardInterrupt:
                logger.info("⏹️  Stopping market data stream")
                break
            except Exception as e:
                logger.error(f"Error streaming data: {e}")
                time.sleep(5)  # Back off on error
    
    def stream_trade_events(self, user_id: int, topic: str = 'trade-events'):
        """
        Stream trade execution events
        
        Args:
            user_id: User ID for trade events
            topic: Kafka topic for trade events
        """
        # This would be called when trades are executed
        pass
    
    def _on_send_success(self, record_metadata):
        """Callback for successful message delivery"""
        logger.debug(
            f"✓ Message delivered to {record_metadata.topic} "
            f"partition {record_metadata.partition} "
            f"offset {record_metadata.offset}"
        )
    
    def _on_send_error(self, excp):
        """Callback for failed message delivery"""
        logger.error(f"✗ Message delivery failed: {excp}")
    
    def close(self):
        """Close Kafka producer gracefully"""
        if self.producer:
            self.producer.flush()
            self.producer.close()
            logger.info("Kafka producer closed")


# Watchlist for streaming (can be configured)
DEFAULT_SYMBOLS = [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA',
    'NVDA', 'META', 'SPY', 'QQQ', 'BTC-USD'
]


if __name__ == "__main__":
    """Run the market data streamer as a standalone service"""
    streamer = MarketDataStreamer()
    
    try:
        streamer.stream_market_data(DEFAULT_SYMBOLS)
    except KeyboardInterrupt:
        logger.info("Shutting down streamer...")
    finally:
        streamer.close()
