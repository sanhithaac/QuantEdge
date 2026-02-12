"""
WebSocket Manager for Real-Time Data Streaming
Consumes Kafka messages and broadcasts to connected WebSocket clients
"""
from fastapi import WebSocket, WebSocketDisconnect
from kafka import KafkaConsumer
from typing import List, Dict, Set
import json
import asyncio
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ConnectionManager:
    """
    Manages WebSocket connections and broadcasts Kafka messages
    Implements pub-sub pattern for real-time data distribution
    """
    
    def __init__(self):
        # Active WebSocket connections
        self.active_connections: List[WebSocket] = []
        
        # Topic subscriptions per connection
        self.subscriptions: Dict[WebSocket, Set[str]] = {}
        
        # Kafka consumer
        self.consumer = None
        self._consumer_task = None
    
    async def connect(self, websocket: WebSocket):
        """Accept new WebSocket connection"""
        await websocket.accept()
        self.active_connections.append(websocket)
        self.subscriptions[websocket] = set()
        logger.info(f"✅ New WebSocket connection. Total: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        """Remove WebSocket connection"""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if websocket in self.subscriptions:
            del self.subscriptions[websocket]
        logger.info(f"❌ WebSocket disconnected. Total: {len(self.active_connections)}")
    
    async def subscribe(self, websocket: WebSocket, symbols: List[str]):
        """Subscribe connection to specific symbols"""
        if websocket in self.subscriptions:
            self.subscriptions[websocket].update(symbols)
            logger.info(f"📡 Subscribed to: {symbols}")
    
    async def unsubscribe(self, websocket: WebSocket, symbols: List[str]):
        """Unsubscribe connection from symbols"""
        if websocket in self.subscriptions:
            self.subscriptions[websocket].difference_update(symbols)
            logger.info(f"🔇 Unsubscribed from: {symbols}")
    
    async def broadcast(self, message: dict):
        """Broadcast message to all connected clients"""
        if not self.active_connections:
            return
        
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to client: {e}")
                disconnected.append(connection)
        
        # Clean up disconnected clients
        for conn in disconnected:
            self.disconnect(conn)
    
    async def send_to_subscribers(self, symbol: str, data: dict):
        """Send data only to clients subscribed to this symbol"""
        disconnected = []
        
        for connection, subscribed_symbols in self.subscriptions.items():
            if symbol in subscribed_symbols or '*' in subscribed_symbols:
                try:
                    await connection.send_json(data)
                except Exception as e:
                    logger.error(f"Error sending to subscriber: {e}")
                    disconnected.append(connection)
        
        # Clean up disconnected clients
        for conn in disconnected:
            self.disconnect(conn)
    
    def start_kafka_consumer(self, bootstrap_servers: List[str] = ['localhost:9092']):
        """Start Kafka consumer in background"""
        try:
            self.consumer = KafkaConsumer(
                'market-data',
                'trade-events',
                bootstrap_servers=bootstrap_servers,
                value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                auto_offset_reset='latest',
                enable_auto_commit=True,
                group_id='websocket-consumer-group'
            )
            logger.info("✅ Kafka Consumer initialized")
            
            # Start consuming in background
            self._consumer_task = asyncio.create_task(self._consume_kafka_messages())
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize Kafka Consumer: {e}")
    
    async def _consume_kafka_messages(self):
        """Consume messages from Kafka and broadcast to WebSocket clients"""
        logger.info("🚀 Starting Kafka message consumption")
        
        try:
            for message in self.consumer:
                data = message.value
                topic = message.topic
                
                # Add metadata
                data['_topic'] = topic
                data['_timestamp'] = datetime.now().isoformat()
                
                # Broadcast based on topic
                if topic == 'market-data':
                    symbol = data.get('symbol')
                    if symbol:
                        await self.send_to_subscribers(symbol, data)
                elif topic == 'trade-events':
                    await self.broadcast(data)
                
                # Allow other tasks to run
                await asyncio.sleep(0)
                
        except Exception as e:
            logger.error(f"Error consuming Kafka messages: {e}")
    
    async def stop_kafka_consumer(self):
        """Stop Kafka consumer gracefully"""
        if self._consumer_task:
            self._consumer_task.cancel()
        if self.consumer:
            self.consumer.close()
        logger.info("Kafka consumer stopped")


# Global connection manager instance
manager = ConnectionManager()
