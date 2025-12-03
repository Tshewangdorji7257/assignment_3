# 🚀 k6 Performance Testing - Quick Start

## ✅ What's Been Created

All k6 performance testing files have been successfully created in the `k6-tests/` directory:

```
k6-tests/
├── 📋 Test Files
│   ├── load-test.js          ⏱️  16 min - Standard load test (up to 50 users)
│   ├── stress-test.js        ⏱️  30 min - Stress test (up to 200 users)
│   ├── spike-test.js         ⏱️  8 min  - Spike test (sudden traffic)
│   ├── soak-test.js          ⏱️  3+ hrs - Long-term stability test
│   └── quick-test.js         ⏱️  2 min  - Quick verification test
│
├── 🔧 Configuration
│   ├── config.js             - Base URL, thresholds, test user
│   └── helpers.js            - Authentication & API helpers
│
├── 🛠️ Helper Scripts
│   ├── run-tests.ps1         - Interactive test runner
│   ├── create-test-user.ps1  - Creates test user
│   └── verify-setup.ps1      - Verifies everything is ready
│
└── 📚 Documentation
    ├── README.md             - Detailed documentation
    ├── GETTING-STARTED.md    - Step-by-step guide
    ├── SETUP-GUIDE.md        - Complete setup instructions
    └── k6-load-test-analysis.md - Results template
```

---

## 🎯 Three Steps to Get Started

### Step 1: Install k6 (5 minutes)

**Open PowerShell as Administrator** and run:

```powershell
choco install k6 -y
```

Then **restart PowerShell** and verify:

```powershell
k6 version
```

> **Note**: If k6 is not installed, you cannot run tests. See detailed installation instructions in `k6-tests/SETUP-GUIDE.md`

---

### Step 2: Start Backend Server (Keep Running)

**Terminal 1** - Start the backend:

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app

# Option A: Run executable (if exists)
.\realworld-server.exe

# Option B: Run with Go
go run .
```

**Keep this terminal open!** The server must stay running during tests.

Verify it's working by opening: http://localhost:8080/api/tags

---

### Step 3: Run Tests

**Terminal 2** - Navigate to k6-tests and run:

```powershell
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app\k6-tests

# First time: Create test user
.\create-test-user.ps1

# Verify everything is ready
.\verify-setup.ps1

# Run quick test (2 minutes - recommended first!)
k6 run quick-test.js

# Or use interactive menu
.\run-tests.ps1
```

---

## 📊 Running Tests

### Quick Test (Recommended First)

```powershell
k6 run quick-test.js
```

**Duration**: 2 minutes  
**Purpose**: Verify setup and basic functionality

### Full Load Test

```powershell
k6 run load-test.js
```

**Duration**: 16 minutes  
**Users**: Ramps up to 50 concurrent users  
**Purpose**: Standard performance testing

### Save Results

```powershell
k6 run --out json=results/load-test-results.json load-test.js
```

### Run on k6 Cloud (Best Experience!)

```powershell
# First time: Login
k6 login cloud

# Run test
k6 cloud load-test.js
```

Gets you beautiful dashboards and detailed analytics!

---

## 📈 k6 Cloud Setup (Highly Recommended)

k6 Cloud provides the best analysis experience with visual dashboards, which is **perfect for your assignment screenshots**.

### Setup (Free Account)

1. **Sign up** at: https://app.k6.io/account/register

2. **Login from terminal**:
   ```powershell
   k6 login cloud
   ```

3. **Run test on cloud**:
   ```powershell
   k6 cloud load-test.js
   ```

4. **Open the URL** shown in terminal to view real-time dashboard

### Why Use k6 Cloud?

- ✅ **Beautiful dashboards** - Perfect for assignment screenshots
- ✅ **Real-time graphs** - Watch performance metrics live
- ✅ **No local resources** - Tests run on k6 infrastructure
- ✅ **Easy sharing** - Share results with instructors
- ✅ **PDF reports** - Generate professional reports
- ✅ **Historical data** - Compare test runs

---

## 🎓 For Your Assignment

### Required Deliverables

1. **Test Results**:
   - Run load-test.js
   - Capture terminal output
   - Save JSON results

2. **Screenshots**:
   - k6 terminal output
   - k6 Cloud dashboard (recommended)
   - Task Manager (CPU/Memory during test)

3. **Analysis Document**:
   - Fill in `k6-load-test-analysis.md`
   - Include all metrics
   - Add recommendations

### Taking Screenshots

Create a `screenshots` folder:

```powershell
New-Item -ItemType Directory -Path screenshots
```

**What to screenshot:**
1. k6 terminal during test execution
2. k6 final summary statistics
3. k6 Cloud dashboard (if used) - **This looks great in reports!**
4. Task Manager showing CPU/Memory during peak load
5. Any errors or warnings

---

## 🔍 Monitoring During Tests

### Task Manager

1. Press `Ctrl + Shift + Esc`
2. Go to "Performance" tab
3. Watch CPU, Memory, Disk, Network

**Take screenshots at peak load!**

### Resource Monitor

```powershell
resmon
```

Monitor detailed resource usage.

---

## 📝 Understanding Results

After running a test, you'll see output like:

```
✓ articles list status is 200
✓ tags status is 200

checks.........................: 99.50%  ✓ 2985  ✗ 15
http_req_duration..............: avg=125ms min=10ms med=98ms max=2s p(90)=250ms p(95)=380ms
http_req_failed................: 0.50%   ✓ 15    ✗ 2985
http_reqs......................: 3000    31/s
```

### Key Metrics:

- **checks**: % of assertions that passed (want >99%)
- **http_req_duration**: Response times
  - **p(95)**: 95% of requests faster than this (threshold: <500ms)
- **http_req_failed**: Failed requests (want <1%)
- **http_reqs**: Total requests made

Copy these into your analysis document!

---

## 🐛 Troubleshooting

### "k6: command not found"

1. Install: `choco install k6 -y`
2. **Restart PowerShell**
3. Verify: `k6 version`

### "Connection refused"

Backend not running. Start it:

```powershell
cd ..\
.\realworld-server.exe
```

### "Login failed"

Create test user:

```powershell
.\create-test-user.ps1
```

### High error rates

- Backend might be overloaded
- Check server resources in Task Manager
- Try reducing users (edit test file)

---

## 📚 Available Tests

| Test File | Duration | Max Users | Purpose |
|-----------|----------|-----------|---------|
| `quick-test.js` | 2 min | 10 | Quick verification |
| `load-test.js` | 16 min | 50 | **Main assignment test** |
| `stress-test.js` | 30 min | 200 | Find breaking point |
| `spike-test.js` | 8 min | 200 | Sudden traffic spikes |
| `soak-test.js` | 3+ hours | 20 | Long-term stability |

**For your assignment, focus on `load-test.js`**

---

## 🎯 Complete Workflow

### One-Time Setup

```powershell
# 1. Install k6 (as Administrator)
choco install k6 -y

# 2. Restart PowerShell
exit
# Open new PowerShell

# 3. Verify
k6 version
```

### Before Each Test

```powershell
# Terminal 1: Start backend
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app
.\realworld-server.exe

# Terminal 2: Run tests
cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app\k6-tests

# First time only: Create test user
.\create-test-user.ps1

# Verify setup
.\verify-setup.ps1

# Open Task Manager (Ctrl+Shift+Esc)
```

### Run Test

```powershell
# Quick test first
k6 run quick-test.js

# Then full load test
k6 run load-test.js

# Or k6 Cloud (recommended!)
k6 cloud load-test.js
```

### After Test

1. ✅ Take screenshots
2. ✅ Copy metrics to analysis document
3. ✅ Document findings
4. ✅ Make recommendations

---

## 📖 Additional Documentation

- **`README.md`**: Comprehensive documentation
- **`GETTING-STARTED.md`**: Detailed step-by-step guide
- **`SETUP-GUIDE.md`**: Complete setup instructions
- **`k6-load-test-analysis.md`**: Template for your results

---

## 🆘 Need Help?

1. Run verification: `.\verify-setup.ps1`
2. Check `SETUP-GUIDE.md` for detailed troubleshooting
3. Review k6 docs: https://k6.io/docs/

---

## ✨ Summary

Everything is ready to go! Just need to:

1. ✅ **Install k6**: `choco install k6 -y` (restart PowerShell after)
2. ✅ **Start backend**: `.\realworld-server.exe` (keep running)
3. ✅ **Run tests**: `k6 run load-test.js`

**Pro tip**: Use k6 Cloud (`k6 cloud load-test.js`) for amazing dashboards that will make your assignment report look professional! 🎨

Good luck! 🚀
