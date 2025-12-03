# k6 Performance Testing - Getting Started Guide

## Step-by-Step Setup Instructions

Follow these steps in order to set up and run k6 performance tests.

---

## Step 1: Install k6

### Windows (Using Chocolatey)

```powershell
# Install chocolatey if not already installed
# Visit: https://chocolatey.org/install

# Install k6
choco install k6

# Verify installation
k6 version
```

### Alternative: Download Installer
1. Visit: https://k6.io/docs/get-started/installation/
2. Download Windows installer
3. Run installer and follow prompts

---

## Step 2: Start the Backend Server

```powershell
# Navigate to the backend directory
cd golang-gin-realworld-example-app

# Option 1: Run compiled executable (if exists)
.\realworld-server.exe

# Option 2: Run with Go
go run .

# The server should start on http://localhost:8080
```

**Verify backend is running:**
```powershell
curl http://localhost:8080/api/tags
```

You should see a JSON response with tags.

---

## Step 3: Create Test User

Navigate to the k6-tests directory and run the user creation script:

```powershell
cd k6-tests
.\create-test-user.ps1
```

This will create a user with:
- **Email**: test@example.com
- **Password**: password
- **Username**: testuser

**Alternative: Manual Creation**
```powershell
curl -X POST http://localhost:8080/api/users `
  -H "Content-Type: application/json" `
  -d '{"user":{"username":"testuser","email":"test@example.com","password":"password"}}'
```

---

## Step 4: Verify Setup

Run the setup verification script:

```powershell
.\verify-setup.ps1
```

This script checks:
- ✓ k6 is installed
- ✓ Backend server is running
- ✓ Test user credentials work
- ✓ Required directories exist
- ✓ Test files are present

All checks should pass before proceeding.

---

## Step 5: Run Your First Test

### Option A: Quick Test (Recommended First)

```powershell
k6 run quick-test.js
```

This runs a 2-minute test to verify everything works.

### Option B: Full Load Test

```powershell
k6 run load-test.js
```

This runs the full 16-minute load test.

### Option C: Use the Test Runner Script

```powershell
.\run-tests.ps1
```

This provides a menu to select which test to run.

---

## Understanding the Output

During test execution, you'll see:

```
     /\      |‾‾| /‾‾/   /‾‾/
 /\  /  \     |  |/  /   /  /
/  \/    \    |     (   /   ‾‾\
/          \   |  |\  \ |  (‾)  |
/ __________ \  |__| \__\ \_____/ .io

execution: local
   script: load-test.js
   output: -

scenarios: (100.00%) 1 scenario, 50 max VUs
default: Up to 50 VUs for 16m0s

running (01m30.0s), 10/50 VUs, 150 complete
```

### Key Metrics Explained:

- **VUs (Virtual Users)**: Number of simulated concurrent users
- **iterations**: Number of complete test cycles
- **http_reqs**: Total HTTP requests made
- **http_req_duration**: Response time statistics
  - `avg`: Average response time
  - `p(95)`: 95% of requests completed within this time
  - `p(99)`: 99% of requests completed within this time
- **http_req_failed**: Percentage of failed requests
- **checks**: Percentage of successful assertions

---

## Step 6: Analyze Results

### Terminal Output

At the end of the test, k6 shows a summary:

```
✓ articles list status is 200........: 100.00%
✓ tags status is 200.................: 100.00%
✓ current user status is 200.........: 100.00%

checks.........................: 99.50%  ✓ 2985  ✗ 15
data_received..................: 15 MB   16 kB/s
http_req_duration..............: avg=125ms min=10ms med=98ms max=2s p(90)=250ms p(95)=380ms
http_req_failed................: 0.50%   ✓ 15    ✗ 2985
http_reqs......................: 3000    31/s
```

### Save Results to JSON

```powershell
k6 run --out json=results/load-test-results.json load-test.js
```

This saves detailed metrics for later analysis.

---

## Step 7: Run on k6 Cloud (Recommended)

For the best analysis experience with visual dashboards:

### 1. Create k6 Cloud Account

```powershell
# Visit and sign up (free tier available)
start https://app.k6.io/account/register
```

### 2. Login from Terminal

```powershell
k6 login cloud
```

Follow the prompts to authenticate.

### 3. Run Test on Cloud

```powershell
k6 cloud load-test.js
```

This will:
- Upload and execute your test on k6 Cloud
- Provide a URL to view real-time results
- Generate detailed dashboards and graphs
- Allow you to share results easily

### 4. View Results

Open the URL provided in the terminal output to see:
- Real-time performance graphs
- Response time charts
- Throughput metrics
- Error rates
- Geographic distribution (if applicable)

---

## Step 8: Document Results

Fill in the `k6-load-test-analysis.md` template with your findings:

1. **Copy metrics** from k6 terminal output
2. **Take screenshots**:
   - k6 terminal during execution
   - k6 final summary
   - k6 Cloud dashboard
   - Task Manager (CPU/Memory usage)
3. **Analyze performance**:
   - Which endpoints are slowest?
   - Were thresholds met?
   - Any errors encountered?
4. **Make recommendations**:
   - What needs optimization?
   - Can the system handle the load?

---

## Common Test Scenarios

### Test 1: Quick Smoke Test (2 minutes)
```powershell
k6 run quick-test.js
```
Use this to verify setup and catch obvious issues.

### Test 2: Load Test (16 minutes)
```powershell
k6 run load-test.js
```
Standard load test with gradual ramp-up to 50 users.

### Test 3: Stress Test (30 minutes)
```powershell
k6 run stress-test.js
```
Tests system breaking point up to 200 users.

### Test 4: Spike Test (8 minutes)
```powershell
k6 run spike-test.js
```
Tests sudden traffic spikes.

### Test 5: Soak Test (3+ hours)
```powershell
k6 run soak-test.js
```
Long-running test for memory leaks and stability.

---

## Monitoring Server Resources

While tests run, monitor your backend server:

### Option 1: Task Manager
1. Press `Ctrl + Shift + Esc`
2. Go to "Performance" tab
3. Watch CPU, Memory, Disk, Network

### Option 2: Performance Monitor
```powershell
perfmon
```

### Option 3: Resource Monitor
```powershell
resmon
```

### What to Monitor:
- **CPU Usage**: Should stay below 80%
- **Memory Usage**: Watch for memory leaks
- **Disk I/O**: Database performance
- **Network**: Bandwidth usage

---

## Troubleshooting

### Issue: "k6: command not found"
**Solution**:
```powershell
# Install k6
choco install k6

# Restart PowerShell
exit
# Open new PowerShell window

# Verify
k6 version
```

### Issue: "Connection refused" or "Backend not accessible"
**Solution**:
```powershell
# Check if backend is running
curl http://localhost:8080/api/tags

# If not running, start it
cd ..\golang-gin-realworld-example-app
.\realworld-server.exe
```

### Issue: "Login failed" or "401 Unauthorized"
**Solution**:
```powershell
# Create test user
.\create-test-user.ps1

# Or manually:
curl -X POST http://localhost:8080/api/users `
  -H "Content-Type: application/json" `
  -d '{"user":{"username":"testuser","email":"test@example.com","password":"password"}}'
```

### Issue: High error rates during test
**Possible Causes**:
- Backend overloaded (too many VUs)
- Database connection issues
- Memory/CPU exhausted

**Solutions**:
- Reduce number of VUs
- Check server logs
- Monitor server resources
- Optimize database queries

### Issue: Tests taking too long
**Solution**:
Use the quick test for rapid validation:
```powershell
k6 run quick-test.js
```

---

## Best Practices

1. **Always verify setup first**: Run `.\verify-setup.ps1`
2. **Start with quick test**: Before long tests, run `quick-test.js`
3. **Monitor server**: Keep Task Manager open during tests
4. **One test at a time**: Don't run multiple tests simultaneously
5. **Clean state**: Clear test data between runs if needed
6. **Document everything**: Take screenshots and record observations
7. **Use k6 Cloud**: For best analysis and reporting

---

## Next Steps

1. ✅ Complete setup (Steps 1-4)
2. ✅ Run quick test to verify
3. ✅ Run full load test
4. ✅ Monitor and document results
5. ✅ Try k6 Cloud for advanced dashboards
6. ✅ Run other test types (stress, spike)
7. ✅ Complete analysis document
8. ✅ Make optimization recommendations

---

## Additional Resources

- **k6 Documentation**: https://k6.io/docs/
- **k6 Cloud**: https://app.k6.io/
- **Test Types Guide**: https://k6.io/docs/test-types/introduction/
- **Metrics Reference**: https://k6.io/docs/using-k6/metrics/
- **Thresholds Guide**: https://k6.io/docs/using-k6/thresholds/

---

## Getting Help

If you encounter issues:

1. Run `.\verify-setup.ps1` to check configuration
2. Check backend logs for errors
3. Review k6 documentation
4. Check server resource usage
5. Verify test user credentials

---

## Summary Checklist

Before running tests, ensure:

- [ ] k6 is installed (`k6 version`)
- [ ] Backend server is running
- [ ] Test user is created (`.\create-test-user.ps1`)
- [ ] Setup verification passes (`.\verify-setup.ps1`)
- [ ] Task Manager is open for monitoring
- [ ] Ready to take screenshots

You're now ready to run comprehensive performance tests! 🚀
