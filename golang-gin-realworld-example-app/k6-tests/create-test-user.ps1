# Create Test User Script
# Creates the required test user for k6 performance tests

Write-Host "=== Creating Test User for k6 Tests ===" -ForegroundColor Cyan
Write-Host ""

# Check if backend is running
Write-Host "Checking if backend is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/tags" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✓ Backend is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Backend is NOT running" -ForegroundColor Red
    Write-Host "Please start the backend server first." -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Create test user
Write-Host "Creating test user..." -ForegroundColor Yellow
Write-Host "  Email: test@example.com" -ForegroundColor Gray
Write-Host "  Username: testuser" -ForegroundColor Gray
Write-Host "  Password: password" -ForegroundColor Gray
Write-Host ""

$registerPayload = @{
    user = @{
        username = "testuser"
        email = "test@example.com"
        password = "password"
    }
} | ConvertTo-Json

try {
    $registerResponse = Invoke-WebRequest -Uri "http://localhost:8080/api/users" `
        -Method POST `
        -Body $registerPayload `
        -ContentType "application/json" `
        -TimeoutSec 5 `
        -ErrorAction Stop
    
    $userData = $registerResponse.Content | ConvertFrom-Json
    Write-Host "✓ Test user created successfully!" -ForegroundColor Green
    Write-Host "  Username: $($userData.user.username)" -ForegroundColor Gray
    Write-Host "  Email: $($userData.user.email)" -ForegroundColor Gray
    Write-Host "  Token: $($userData.user.token.Substring(0, 20))..." -ForegroundColor Gray
    Write-Host ""
    Write-Host "You can now run k6 tests!" -ForegroundColor Green
    
} catch {
    if ($_.Exception.Response.StatusCode -eq 422) {
        Write-Host "⚠ User already exists - trying to login..." -ForegroundColor Yellow
        Write-Host ""
        
        # Try to login with existing user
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
            Write-Host "✓ Test user already exists and login works!" -ForegroundColor Green
            Write-Host "  Email: $($loginData.user.email)" -ForegroundColor Gray
            Write-Host "  Token: $($loginData.user.token.Substring(0, 20))..." -ForegroundColor Gray
            Write-Host ""
            Write-Host "You can now run k6 tests!" -ForegroundColor Green
            
        } catch {
            Write-Host "✗ User exists but login failed" -ForegroundColor Red
            Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
            Write-Host ""
            Write-Host "You may need to manually delete and recreate the user in the database." -ForegroundColor Yellow
        }
    } else {
        Write-Host "✗ Failed to create test user" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host ""
        Write-Host "Please check:" -ForegroundColor Yellow
        Write-Host "  1. Backend server is running" -ForegroundColor Gray
        Write-Host "  2. Database is accessible" -ForegroundColor Gray
        Write-Host "  3. API endpoint is correct" -ForegroundColor Gray
    }
}
Write-Host ""
