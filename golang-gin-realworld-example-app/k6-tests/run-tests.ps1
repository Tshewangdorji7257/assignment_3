# k6 Performance Testing Suite
# Run all performance tests and generate reports

Write-Host "=== k6 Performance Testing Suite ===" -ForegroundColor Cyan
Write-Host ""

# Check if k6 is installed
Write-Host "Checking k6 installation..." -ForegroundColor Yellow
$k6Version = k6 version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: k6 is not installed!" -ForegroundColor Red
    Write-Host "Please install k6 using: choco install k6" -ForegroundColor Yellow
    exit 1
}
Write-Host "k6 is installed: $k6Version" -ForegroundColor Green
Write-Host ""

# Check if backend is running
Write-Host "Checking if backend is running on http://localhost:8080..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/tags" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "WARNING: Backend might not be running on http://localhost:8080" -ForegroundColor Red
    Write-Host "Please ensure the backend server is started before running tests." -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit 1
    }
}
Write-Host ""

# Create results directory
$resultsDir = ".\results"
if (!(Test-Path $resultsDir)) {
    New-Item -ItemType Directory -Path $resultsDir | Out-Null
    Write-Host "Created results directory" -ForegroundColor Green
}

# Create screenshots directory
$screenshotsDir = ".\screenshots"
if (!(Test-Path $screenshotsDir)) {
    New-Item -ItemType Directory -Path $screenshotsDir | Out-Null
    Write-Host "Created screenshots directory" -ForegroundColor Green
}
Write-Host ""

# Menu for test selection
Write-Host "Select test to run:" -ForegroundColor Cyan
Write-Host "1. Load Test (16 minutes)"
Write-Host "2. Stress Test (30 minutes)"
Write-Host "3. Spike Test (8 minutes)"
Write-Host "4. Soak Test (3+ hours - Not recommended for quick testing)"
Write-Host "5. Quick Load Test (2 minutes - for testing)"
Write-Host "6. Run All Tests (except Soak Test)"
Write-Host "7. Exit"
Write-Host ""

$choice = Read-Host "Enter your choice (1-7)"

function Run-LoadTest {
    Write-Host "`n=== Running Load Test ===" -ForegroundColor Cyan
    Write-Host "Duration: ~16 minutes" -ForegroundColor Yellow
    Write-Host "This will test the system with gradually increasing load up to 50 concurrent users." -ForegroundColor Yellow
    Write-Host ""
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    k6 run --out json="$resultsDir/load-test-$timestamp.json" load-test.js
    
    Write-Host "`nLoad test completed!" -ForegroundColor Green
    Write-Host "Results saved to: $resultsDir/load-test-$timestamp.json" -ForegroundColor Green
}

function Run-StressTest {
    Write-Host "`n=== Running Stress Test ===" -ForegroundColor Cyan
    Write-Host "Duration: ~30 minutes" -ForegroundColor Yellow
    Write-Host "This will stress test the system up to 200 concurrent users." -ForegroundColor Yellow
    Write-Host ""
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    k6 run --out json="$resultsDir/stress-test-$timestamp.json" stress-test.js
    
    Write-Host "`nStress test completed!" -ForegroundColor Green
    Write-Host "Results saved to: $resultsDir/stress-test-$timestamp.json" -ForegroundColor Green
}

function Run-SpikeTest {
    Write-Host "`n=== Running Spike Test ===" -ForegroundColor Cyan
    Write-Host "Duration: ~8 minutes" -ForegroundColor Yellow
    Write-Host "This will test how the system handles sudden traffic spikes." -ForegroundColor Yellow
    Write-Host ""
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    k6 run --out json="$resultsDir/spike-test-$timestamp.json" spike-test.js
    
    Write-Host "`nSpike test completed!" -ForegroundColor Green
    Write-Host "Results saved to: $resultsDir/spike-test-$timestamp.json" -ForegroundColor Green
}

function Run-SoakTest {
    Write-Host "`n=== Running Soak Test ===" -ForegroundColor Cyan
    Write-Host "Duration: 3+ hours" -ForegroundColor Red
    Write-Host "This is a long-running test to check for memory leaks and stability issues." -ForegroundColor Yellow
    $confirm = Read-Host "Are you sure you want to run this test? (yes/no)"
    if ($confirm -ne "yes") {
        Write-Host "Soak test cancelled." -ForegroundColor Yellow
        return
    }
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    k6 run --out json="$resultsDir/soak-test-$timestamp.json" soak-test.js
    
    Write-Host "`nSoak test completed!" -ForegroundColor Green
    Write-Host "Results saved to: $resultsDir/soak-test-$timestamp.json" -ForegroundColor Green
}

function Run-QuickTest {
    Write-Host "`n=== Running Quick Load Test ===" -ForegroundColor Cyan
    Write-Host "Duration: ~2 minutes" -ForegroundColor Yellow
    Write-Host "This is a shortened version for quick testing." -ForegroundColor Yellow
    Write-Host ""
    
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    k6 run --duration 2m --vus 10 --out json="$resultsDir/quick-test-$timestamp.json" load-test.js
    
    Write-Host "`nQuick test completed!" -ForegroundColor Green
    Write-Host "Results saved to: $resultsDir/quick-test-$timestamp.json" -ForegroundColor Green
}

# Execute based on choice
switch ($choice) {
    "1" { Run-LoadTest }
    "2" { Run-StressTest }
    "3" { Run-SpikeTest }
    "4" { Run-SoakTest }
    "5" { Run-QuickTest }
    "6" {
        Write-Host "`nRunning all tests (except Soak Test)..." -ForegroundColor Cyan
        Write-Host "Total estimated time: ~54 minutes" -ForegroundColor Yellow
        Write-Host ""
        
        Run-LoadTest
        Start-Sleep -Seconds 30
        Run-StressTest
        Start-Sleep -Seconds 30
        Run-SpikeTest
        
        Write-Host "`n=== All Tests Completed! ===" -ForegroundColor Green
    }
    "7" {
        Write-Host "Exiting..." -ForegroundColor Yellow
        exit 0
    }
    default {
        Write-Host "Invalid choice!" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "=== Test Execution Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Review the results in the '$resultsDir' directory" -ForegroundColor Yellow
Write-Host "2. Take screenshots of the terminal output and save them in the '$screenshotsDir' directory" -ForegroundColor Yellow
Write-Host "3. Fill in the k6-load-test-analysis.md template with your results" -ForegroundColor Yellow
Write-Host "4. Consider running tests on k6 Cloud for detailed dashboards:" -ForegroundColor Yellow
Write-Host "   k6 cloud load-test.js" -ForegroundColor Gray
Write-Host ""
