# Pre-Test Setup Verification Script
# Ensures everything is ready before running k6 tests

Write-Host "=== k6 Test Environment Verification ===" -ForegroundColor Cyan
Write-Host ""

$allChecks = $true

# Check 1: k6 Installation
Write-Host "[1/5] Checking k6 installation..." -ForegroundColor Yellow
try {
    $k6Version = k6 version 2>&1 | Out-String
    if ($k6Version -match "k6") {
        Write-Host "  ✓ k6 is installed" -ForegroundColor Green
        Write-Host "    Version: $($k6Version.Trim())" -ForegroundColor Gray
    } else {
        Write-Host "  ✗ k6 is NOT installed" -ForegroundColor Red
        Write-Host "    Install with: choco install k6" -ForegroundColor Yellow
        $allChecks = $false
    }
} catch {
    Write-Host "  ✗ k6 is NOT installed" -ForegroundColor Red
    Write-Host "    Install with: choco install k6" -ForegroundColor Yellow
    $allChecks = $false
}
Write-Host ""

# Check 2: Backend Server
Write-Host "[2/5] Checking backend server..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/tags" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "  ✓ Backend server is running on http://localhost:8080" -ForegroundColor Green
    Write-Host "    Status Code: $($response.StatusCode)" -ForegroundColor Gray
} catch {
    Write-Host "  ✗ Backend server is NOT accessible" -ForegroundColor Red
    Write-Host "    Please start the backend server:" -ForegroundColor Yellow
    Write-Host "    cd golang-gin-realworld-example-app" -ForegroundColor Gray
    Write-Host "    .\realworld-server.exe (or 'go run .')" -ForegroundColor Gray
    $allChecks = $false
}
Write-Host ""

# Check 3: Test User Login
Write-Host "[3/5] Checking test user credentials..." -ForegroundColor Yellow
$loginPayload = @{
    user = @{
        email = "test@example.com"
        password = "password"
    }
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "http://localhost:8080/api/users/login" `
        -Method POST `
        -Body $loginPayload `
        -ContentType "application/json" `
        -TimeoutSec 5 `
        -ErrorAction Stop
    
    $loginData = $loginResponse.Content | ConvertFrom-Json
    if ($loginData.user.token) {
        Write-Host "  ✓ Test user login successful" -ForegroundColor Green
        Write-Host "    Email: test@example.com" -ForegroundColor Gray
        Write-Host "    Token obtained successfully" -ForegroundColor Gray
    }
} catch {
    Write-Host "  ✗ Test user login FAILED" -ForegroundColor Red
    Write-Host "    Please create a test user with:" -ForegroundColor Yellow
    Write-Host "    Email: test@example.com" -ForegroundColor Gray
    Write-Host "    Password: password" -ForegroundColor Gray
    Write-Host "" -ForegroundColor Yellow
    Write-Host "    You can create it using this command:" -ForegroundColor Yellow
    Write-Host "    curl -X POST http://localhost:8080/api/users ``" -ForegroundColor Gray
    Write-Host "      -H `"Content-Type: application/json`" ``" -ForegroundColor Gray
    Write-Host "      -d '{`"user`":{`"username`":`"testuser`",`"email`":`"test@example.com`",`"password`":`"password`"}}'" -ForegroundColor Gray
    $allChecks = $false
}
Write-Host ""

# Check 4: Required Directories
Write-Host "[4/5] Checking directory structure..." -ForegroundColor Yellow
$requiredDirs = @("results", "screenshots")
foreach ($dir in $requiredDirs) {
    if (Test-Path $dir) {
        Write-Host "  ✓ Directory '$dir' exists" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Directory '$dir' does not exist - will be created" -ForegroundColor Yellow
        New-Item -ItemType Directory -Path $dir | Out-Null
        Write-Host "    Created directory: $dir" -ForegroundColor Green
    }
}
Write-Host ""

# Check 5: Test Files
Write-Host "[5/5] Checking test files..." -ForegroundColor Yellow
$testFiles = @("config.js", "helpers.js", "load-test.js", "stress-test.js", "spike-test.js", "soak-test.js")
$missingFiles = @()
foreach ($file in $testFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file is missing" -ForegroundColor Red
        $missingFiles += $file
        $allChecks = $false
    }
}
Write-Host ""

# Summary
Write-Host "=== Verification Summary ===" -ForegroundColor Cyan
if ($allChecks) {
    Write-Host "✓ All checks passed! You're ready to run k6 tests." -ForegroundColor Green
    Write-Host ""
    Write-Host "To run tests:" -ForegroundColor Cyan
    Write-Host "  1. Run the test script: .\run-tests.ps1" -ForegroundColor Yellow
    Write-Host "  2. Or run manually: k6 run load-test.js" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "For k6 Cloud (recommended for dashboards):" -ForegroundColor Cyan
    Write-Host "  1. Sign up at: https://app.k6.io/" -ForegroundColor Yellow
    Write-Host "  2. Run: k6 cloud load-test.js" -ForegroundColor Yellow
} else {
    Write-Host "✗ Some checks failed. Please fix the issues above before running tests." -ForegroundColor Red
    Write-Host ""
    Write-Host "Common fixes:" -ForegroundColor Cyan
    Write-Host "  - Install k6: choco install k6" -ForegroundColor Yellow
    Write-Host "  - Start backend server in golang-gin-realworld-example-app directory" -ForegroundColor Yellow
    Write-Host "  - Create test user with email: test@example.com, password: password" -ForegroundColor Yellow
}
Write-Host ""
