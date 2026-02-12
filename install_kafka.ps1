# Kafka Installation Script for Windows
# Run this in PowerShell as Administrator

Write-Host "Installing Apache Kafka on Windows..." -ForegroundColor Cyan

# Check if Java is installed
Write-Host "`nChecking Java installation..." -ForegroundColor Yellow
try {
    $javaVersion = java -version 2>&1 | Select-String "version"
    Write-Host "Java is installed: $javaVersion" -ForegroundColor Green
} catch {
    Write-Host "Java is not installed!" -ForegroundColor Red
    Write-Host "Please install Java 11 or higher from: https://www.oracle.com/java/technologies/downloads/" -ForegroundColor Yellow
    exit
}

# Download Kafka
$kafkaVersion = "3.6.1"
$kafkaUrl = "https://downloads.apache.org/kafka/$kafkaVersion/kafka_2.13-$kafkaVersion.tgz"
$downloadPath = "$env:TEMP\kafka.tgz"
$extractPath = "C:\kafka"

Write-Host "`nDownloading Kafka $kafkaVersion..." -ForegroundColor Yellow
Invoke-WebRequest -Uri $kafkaUrl -OutFile $downloadPath

Write-Host "`nExtracting Kafka to $extractPath..." -ForegroundColor Yellow
# Extract using tar (built into Windows 10+)
New-Item -ItemType Directory -Force -Path $extractPath | Out-Null
tar -xzf $downloadPath -C $extractPath --strip-components=1

Write-Host "`nKafka installed successfully!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Open 3 separate PowerShell terminals" -ForegroundColor White
Write-Host "2. Terminal 1 - Start Zookeeper:" -ForegroundColor White
Write-Host "   cd C:\kafka" -ForegroundColor Gray
Write-Host "   .\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties" -ForegroundColor Gray
Write-Host "`n3. Terminal 2 - Start Kafka Server:" -ForegroundColor White
Write-Host "   cd C:\kafka" -ForegroundColor Gray
Write-Host "   .\bin\windows\kafka-server-start.bat .\config\server.properties" -ForegroundColor Gray
Write-Host "`n4. Terminal 3 - Create Topics:" -ForegroundColor White
Write-Host "   cd C:\kafka" -ForegroundColor Gray
Write-Host "   .\bin\windows\kafka-topics.bat --create --topic market-data --bootstrap-server localhost:9092" -ForegroundColor Gray
Write-Host "   .\bin\windows\kafka-topics.bat --create --topic trade-events --bootstrap-server localhost:9092" -ForegroundColor Gray

Write-Host "`nInstallation complete!" -ForegroundColor Green
