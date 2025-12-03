# Complete Setup Guide for k6 Performance Testing

## Current Status

✅ **Completed:**
- k6 test files created
- Helper scripts created
- Documentation created

⚠️ **Required Actions:**
1. Install k6
2. Start the backend server
3. Create test user
4. Run tests

---

## Quick Start Commands

### 1. Install k6 (Run as Administrator)

```powershell
# Option 1: Using Chocolatey (Recommended)
choco install k6 -y

# Option 2: Using winget
winget install k6 --source winget

# Option 3: Using scoop
scoop install k6
```

After installation, **restart PowerShell** and verify:
```powershell
k6 version
```

### 2. Start Backend Server

```powershell
# Go to backend directory
cd ..\

# Check if executable exists
if (Test-Path ".\realworld-server.exe") {
    # Run executable
    .\realworld-server.exe
} else {
    # Or run with Go
    go run .
}
```

**Keep this terminal open** - the server needs to keep running.

### 3. Create Test User (New Terminal)

Open a **new PowerShell window** and run:

```powershell
# Navigate to k6-tests directory
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app\k6-tests

# Create test user
.\create-test-user.ps1
```

### 4. Verify Setup

```powershell
# Still in k6-tests directory
.\verify-setup.ps1
```

All checks should pass ✓

### 5. Run Tests

```powershell
# Option 1: Interactive menu
.\run-tests.ps1

# Option 2: Quick test (2 minutes)
k6 run quick-test.js

# Option 3: Full load test (16 minutes)
k6 run load-test.js

# Option 4: Save results to file
k6 run --out json=results/load-test-results.json load-test.js
```

---

## Detailed Installation Instructions

### Installing k6

#### Method 1: Chocolatey (Recommended)

1. **Open PowerShell as Administrator**:
   - Press `Windows + X`
   - Click "Windows PowerShell (Admin)" or "Terminal (Admin)"

2. **Install k6**:
   ```powershell
   choco install k6 -y
   ```

3. **Wait for installation to complete**

4. **Close and reopen PowerShell** (important!)

5. **Verify installation**:
   ```powershell
   k6 version
   ```
   You should see: `k6 v0.xx.x`

#### Method 2: Direct Download

1. Visit: https://github.com/grafana/k6/releases
2. Download: `k6-v0.xx.x-windows-amd64.zip`
3. Extract to: `C:\k6\`
4. Add to PATH:
   ```powershell
   $env:Path += ";C:\k6"
   [Environment]::SetEnvironmentVariable("Path", $env:Path, [EnvironmentVariableTarget]::Machine)
   ```
5. Restart PowerShell and verify: `k6 version`

---

## Backend Server Setup

### Option 1: Using Existing Executable

If `realworld-server.exe` exists:

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app
.\realworld-server.exe
```

### Option 2: Build and Run with Go

If you need to build:

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app

# Build
go build -o realworld-server.exe .

# Run
.\realworld-server.exe
```

### Option 3: Run Directly with Go

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app
go run .
```

### Verify Backend is Running

In a **new terminal**:

```powershell
curl http://localhost:8080/api/tags
```

You should see JSON response with tags.

---

## Test User Setup

The tests require a user account:
- **Email**: test@example.com
- **Password**: password

### Automated Creation

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app\k6-tests
.\create-test-user.ps1
```

### Manual Creation

```powershell
curl -X POST http://localhost:8080/api/users `
  -H "Content-Type: application/json" `
  -d '{"user":{"username":"testuser","email":"test@example.com","password":"password"}}'
```

---

## Running Tests

### Test Options

| Test | Duration | Max Users | Purpose |
|------|----------|-----------|---------|
| quick-test.js | 2 min | 10 | Quick verification |
| load-test.js | 16 min | 50 | Standard load test |
| stress-test.js | 30 min | 200 | Find breaking point |
| spike-test.js | 8 min | 200 | Sudden traffic spikes |
| soak-test.js | 3+ hours | 20 | Long-term stability |

### Running Individual Tests

```powershell
# Quick test (recommended first)
k6 run quick-test.js

# Full load test
k6 run load-test.js

# Stress test
k6 run stress-test.js

# Spike test
k6 run spike-test.js
```

### Using Test Runner Script

```powershell
.\run-tests.ps1
```

This presents an interactive menu:
1. Load Test (16 minutes)
2. Stress Test (30 minutes)
3. Spike Test (8 minutes)
4. Soak Test (3+ hours)
5. Quick Load Test (2 minutes)
6. Run All Tests
7. Exit

### Saving Results

```powershell
# Save to JSON
k6 run --out json=results/test-results.json load-test.js

# Results will be in: results/test-results.json
```

---

## k6 Cloud Setup (Recommended for Best Experience)

### Why Use k6 Cloud?

- ✅ Visual dashboards
- ✅ Real-time graphs
- ✅ Historical comparisons
- ✅ Easy sharing
- ✅ PDF reports
- ✅ No local resource usage

### Setup Steps

1. **Create Account**:
   ```powershell
   start https://app.k6.io/account/register
   ```

2. **Login from Terminal**:
   ```powershell
   k6 login cloud
   ```
   Follow the browser prompts to authenticate.

3. **Run Test on Cloud**:
   ```powershell
   k6 cloud load-test.js
   ```

4. **View Results**:
   Open the URL shown in terminal output.

### k6 Cloud Features

- **Performance Overview**: Response times, throughput, errors
- **Time Series Graphs**: Real-time metrics visualization
- **Endpoint Analysis**: Per-endpoint performance breakdown
- **Threshold Tracking**: See which thresholds passed/failed
- **Comparison**: Compare multiple test runs
- **Sharing**: Share results with team members

---

## Monitoring During Tests

### Using Task Manager

1. Press `Ctrl + Shift + Esc`
2. Go to "Performance" tab
3. Monitor:
   - CPU Usage
   - Memory Usage
   - Disk Activity
   - Network Activity

### Using Resource Monitor

```powershell
resmon
```

Monitor:
- CPU usage by process
- Memory consumption
- Disk I/O
- Network connections

### What to Watch For

- **CPU Spikes**: Should stay under 80%
- **Memory Growth**: Watch for memory leaks
- **Disk I/O**: Database performance indicator
- **Network**: Bandwidth limitations

---

## Understanding Test Results

### Terminal Output Example

```
     ✓ articles list status is 200
     ✓ tags status is 200
     ✓ current user status is 200

     checks.........................: 99.50%  ✓ 2985  ✗ 15
     data_received..................: 15 MB   16 kB/s
     http_req_duration..............: avg=125ms min=10ms med=98ms max=2s p(90)=250ms p(95)=380ms
     http_req_failed................: 0.50%   ✓ 15    ✗ 2985
     http_reqs......................: 3000    31/s
     iterations.....................: 500     5.2/s
```

### Key Metrics Explained

| Metric | Meaning | Good Value |
|--------|---------|------------|
| **checks** | % of assertions passed | >99% |
| **http_req_duration** | Response time | p95 <500ms |
| **http_req_failed** | Failed requests % | <1% |
| **http_reqs** | Total requests | Varies |
| **iterations** | Completed test cycles | Varies |

### Response Time Breakdown

- **avg**: Average response time
- **min**: Fastest response
- **med (p50)**: Median - 50% faster than this
- **p(90)**: 90% of requests faster than this
- **p(95)**: 95% of requests faster than this (threshold)
- **p(99)**: 99% of requests faster than this
- **max**: Slowest response

---

## Completing the Analysis Document

After running tests, fill in `k6-load-test-analysis.md`:

1. **Copy metrics** from terminal output
2. **Take screenshots**:
   - k6 terminal during test
   - k6 final summary
   - k6 Cloud dashboard (if used)
   - Task Manager during peak load
3. **Document findings**:
   - Which endpoints are slow?
   - Were thresholds met?
   - What errors occurred?
4. **Make recommendations**:
   - What needs optimization?
   - Can system handle expected load?
   - What's the breaking point?

### Screenshots to Take

Create a `screenshots` folder and save:

1. **k6-terminal-running.png**: Test in progress
2. **k6-terminal-summary.png**: Final statistics
3. **k6-cloud-dashboard.png**: Cloud dashboard (if used)
4. **task-manager-cpu.png**: CPU usage during test
5. **task-manager-memory.png**: Memory usage during test
6. **any-errors.png**: Any error messages

---

## Troubleshooting Guide

### Issue: k6 not found after installation

**Solution:**
1. Close all PowerShell windows
2. Open new PowerShell
3. Try: `k6 version`
4. If still not working, restart computer

### Issue: Backend connection refused

**Solution:**
```powershell
# Check if backend is running
Get-Process | Where-Object {$_.ProcessName -like "*realworld*"}

# If not running, start it
cd ..\
.\realworld-server.exe
```

### Issue: Test user login fails

**Solution:**
```powershell
# Recreate test user
.\create-test-user.ps1

# Or manually verify
curl http://localhost:8080/api/users/login `
  -X POST `
  -H "Content-Type: application/json" `
  -d '{"user":{"email":"test@example.com","password":"password"}}'
```

### Issue: High error rates (>5%)

**Possible causes:**
- Backend overloaded
- Database issues
- Too many virtual users
- Network problems

**Solutions:**
1. Check backend logs
2. Monitor server resources
3. Reduce VUs in test
4. Check database connections

### Issue: Slow response times

**Solutions:**
1. Check database query performance
2. Monitor server resources
3. Look for memory leaks
4. Check network latency

---

## Complete Workflow

### Setup Phase (One Time)

1. **Install k6** (as Administrator):
   ```powershell
   choco install k6 -y
   ```

2. **Restart PowerShell**

3. **Verify k6**:
   ```powershell
   k6 version
   ```

### Before Each Test Run

1. **Start Backend** (Terminal 1):
   ```powershell
   cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app
   .\realworld-server.exe
   ```

2. **Create Test User** (Terminal 2, first time only):
   ```powershell
   cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app\k6-tests
   .\create-test-user.ps1
   ```

3. **Verify Setup** (Terminal 2):
   ```powershell
   .\verify-setup.ps1
   ```

4. **Open Task Manager** for monitoring

### Running Tests

```powershell
# Option 1: Interactive
.\run-tests.ps1

# Option 2: Direct
k6 run load-test.js

# Option 3: With results
k6 run --out json=results/load-test-results.json load-test.js

# Option 4: k6 Cloud
k6 cloud load-test.js
```

### After Tests

1. **Take screenshots**
2. **Fill in analysis document**
3. **Review server logs**
4. **Document recommendations**

---

## File Structure

```
k6-tests/
├── config.js                    # Configuration settings
├── helpers.js                   # Helper functions
├── load-test.js                 # Main load test (16 min)
├── stress-test.js               # Stress test (30 min)
├── spike-test.js                # Spike test (8 min)
├── soak-test.js                 # Soak test (3+ hours)
├── quick-test.js                # Quick test (2 min)
├── run-tests.ps1                # Test runner script
├── create-test-user.ps1         # User creation script
├── verify-setup.ps1             # Setup verification
├── k6-load-test-analysis.md     # Results template
├── README.md                    # Documentation
├── GETTING-STARTED.md           # Quick start guide
├── SETUP-GUIDE.md               # This file
├── results/                     # Test results (JSON)
└── screenshots/                 # Screenshots for report
```

---

## Next Steps

1. ✅ **Install k6**: `choco install k6 -y`
2. ✅ **Start backend**: `.\realworld-server.exe`
3. ✅ **Create test user**: `.\create-test-user.ps1`
4. ✅ **Verify setup**: `.\verify-setup.ps1`
5. ✅ **Run quick test**: `k6 run quick-test.js`
6. ✅ **Run full test**: `k6 run load-test.js`
7. ✅ **Try k6 Cloud**: `k6 cloud load-test.js`
8. ✅ **Document results**: Fill in analysis template

---

## Support & Resources

- **k6 Documentation**: https://k6.io/docs/
- **k6 Cloud**: https://app.k6.io/
- **k6 Community**: https://community.k6.io/
- **GitHub Issues**: https://github.com/grafana/k6/issues

---

## Summary

You now have a complete k6 performance testing suite! Follow the workflow above to run your tests and analyze the results. Make sure to document everything for your assignment report.

Good luck with your performance testing! 🚀
