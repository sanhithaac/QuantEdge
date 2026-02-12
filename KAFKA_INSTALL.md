# Kafka Installation Guide for Windows

## Problem: Java is not installed (required for Kafka)

---

## Option 1: Install Java + Kafka (Recommended)

### Step 1: Install Java
1. Download Java 17 (LTS): https://download.oracle.com/java/17/latest/jdk-17_windows-x64_bin.exe
2. Run the installer
3. Restart PowerShell after installation

### Step 2: Verify Java Installation
```powershell
java -version
# Should show: java version "17.x.x"
```

### Step 3: Download Kafka
1. Go to: https://kafka.apache.org/downloads
2. Download: **kafka_2.13-3.6.1.tgz** (Binary downloads)
3. Extract to `C:\kafka`

### Step 4: Start Kafka Services

**Terminal 1 - Zookeeper:**
```powershell
cd C:\kafka
.\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties
```

**Terminal 2 - Kafka Server:**
```powershell
cd C:\kafka
.\bin\windows\kafka-server-start.bat .\config\server.properties
```

**Terminal 3 - Create Topics:**
```powershell
cd C:\kafka
.\bin\windows\kafka-topics.bat --create --topic market-data --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic trade-events --bootstrap-server localhost:9092
```

---

## Option 2: Use Docker (Easier, No Java Required)

### Step 1: Install Docker Desktop
Download from: https://www.docker.com/products/docker-desktop/

### Step 2: Create docker-compose.yml
Already created in your project folder!

### Step 3: Start Kafka with Docker
```powershell
cd C:\Users\Sunny-Cherry\Desktop\QuantEdge
docker-compose up -d
```

### Step 4: Verify Kafka is Running
```powershell
docker ps
# Should show zookeeper and kafka containers
```

---

## Option 3: Skip Kafka (Platform Still Works!)

**Your platform works WITHOUT Kafka** - you just won't have real-time streaming.

You can:
- Use the platform normally
- Add Kafka later when you want real-time features
- The WebSocket endpoint will still work (just no data until Kafka is running)

---

## After Kafka is Running

### Start the Market Data Streamer:
```powershell
cd C:\Users\Sunny-Cherry\Desktop\QuantEdge
python -m app.kafka_producer
```

### Start the Backend (if not running):
```powershell
uvicorn app.main_enhanced:app --reload
```

### Frontend should already be running:
```powershell
cd frontend
npm run dev
```

---

## Troubleshooting

### "Java not found"
- Install Java 17 from the link above
- Restart PowerShell after installation

### "Port 9092 already in use"
- Kafka is already running
- Or another service is using that port

### "Cannot connect to Kafka"
- Make sure Zookeeper is running first
- Then start Kafka server
- Check Windows Firewall

---

## Quick Start (Docker - Recommended)

1. Install Docker Desktop
2. Run: `docker-compose up -d`
3. Run: `python -m app.kafka_producer`
4. Done! Real-time streaming is active

---

**Choose the option that works best for you!**
