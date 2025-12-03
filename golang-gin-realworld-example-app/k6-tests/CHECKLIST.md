# k6 Performance Testing Checklist

## Pre-Test Setup Checklist

### Software Installation
- [ ] k6 is installed (`choco install k6 -y`)
- [ ] k6 command works (`k6 version` shows version)
- [ ] PowerShell is restarted after k6 installation

### Backend Server
- [ ] Backend server is built (if needed)
- [ ] Backend server is running on http://localhost:8080
- [ ] API endpoint is accessible (test with: `curl http://localhost:8080/api/tags`)

### Test User
- [ ] Test user is created (run `.\create-test-user.ps1`)
- [ ] Test user can login successfully
- [ ] Credentials are: test@example.com / password

### Environment Verification
- [ ] All checks pass in `.\verify-setup.ps1`
- [ ] All test files exist in k6-tests directory
- [ ] Results directory exists
- [ ] Screenshots directory exists

---

## Test Execution Checklist

### Before Running Tests
- [ ] Backend server is running (keep Terminal 1 open)
- [ ] Task Manager is open for monitoring
- [ ] Ready to take screenshots
- [ ] Know which test to run (start with quick-test.js)

### Running Tests
- [ ] Quick test runs successfully (`k6 run quick-test.js`)
- [ ] Load test executed (`k6 run load-test.js` OR `k6 cloud load-test.js`)
- [ ] Results saved to file (if using local: `--out json=results/...`)
- [ ] No major errors during execution

### During Test Monitoring
- [ ] Monitor CPU usage in Task Manager
- [ ] Monitor Memory usage in Task Manager
- [ ] Watch for error rates in k6 output
- [ ] Note any performance issues

---

## Screenshot Checklist

### Required Screenshots
- [ ] k6 terminal showing test in progress
- [ ] k6 terminal showing final summary/statistics
- [ ] Task Manager - CPU usage during peak load
- [ ] Task Manager - Memory usage during peak load

### k6 Cloud Screenshots (if used - HIGHLY RECOMMENDED)
- [ ] k6 Cloud dashboard overview
- [ ] Performance graphs (response time)
- [ ] Throughput graphs
- [ ] Error rate graphs
- [ ] Checks/thresholds status

### Optional Screenshots
- [ ] Backend server logs during test
- [ ] Resource Monitor showing detailed metrics
- [ ] Any error messages or warnings
- [ ] Database connection stats (if accessible)

### Screenshot Organization
- [ ] All screenshots saved in `screenshots/` directory
- [ ] Screenshots are named clearly (e.g., `k6-terminal-summary.png`)
- [ ] Screenshots are high quality and readable

---

## Analysis Document Checklist

### Test Configuration Section
- [ ] Virtual users profile documented
- [ ] Test duration recorded
- [ ] Ramp-up/ramp-down strategy described
- [ ] Thresholds documented

### Performance Metrics Section
- [ ] Total requests recorded
- [ ] Requests per second (RPS) documented
- [ ] Average response time noted
- [ ] p95 response time noted
- [ ] p99 response time noted
- [ ] Min/Max response times documented

### Request Analysis Section
- [ ] Breakdown by endpoint completed
- [ ] Each endpoint's metrics documented:
  - [ ] GET /api/articles
  - [ ] GET /api/tags
  - [ ] GET /api/user
  - [ ] POST /api/articles
  - [ ] GET /api/articles/:slug
  - [ ] POST /api/articles/:slug/favorite

### Success/Failure Rates Section
- [ ] Total successful requests counted
- [ ] Failed requests counted and percentage calculated
- [ ] Error types identified and documented
- [ ] Error causes analyzed

### Threshold Analysis Section
- [ ] Response time threshold (p95<500ms) status documented
- [ ] Error rate threshold (<1%) status documented
- [ ] Response time distribution documented
- [ ] Check success rates for all checks documented

### Resource Utilization Section
- [ ] Peak CPU usage documented
- [ ] Average CPU usage documented
- [ ] Peak memory usage documented
- [ ] Average memory usage documented
- [ ] Disk I/O noted
- [ ] Network I/O noted
- [ ] Database connections monitored
- [ ] Bottlenecks identified

### Findings and Recommendations Section
- [ ] Performance bottlenecks identified
- [ ] Slow endpoints documented
- [ ] Optimization suggestions provided
- [ ] Immediate actions listed
- [ ] Short-term improvements listed
- [ ] Long-term improvements listed

### Screenshots Section
- [ ] All screenshots embedded in document
- [ ] Screenshot captions added
- [ ] Screenshots are referenced in text

---

## k6 Cloud Setup Checklist (Recommended)

### Account Setup
- [ ] Signed up at https://app.k6.io/
- [ ] Email verified
- [ ] Logged in successfully

### Terminal Authentication
- [ ] Ran `k6 login cloud`
- [ ] Authentication successful
- [ ] Token saved

### Running Tests on Cloud
- [ ] First test run: `k6 cloud quick-test.js`
- [ ] Main test run: `k6 cloud load-test.js`
- [ ] Dashboard URL opened
- [ ] Results visible in real-time

### Cloud Results
- [ ] Performance overview captured
- [ ] Graphs and charts screenshot
- [ ] Threshold status noted
- [ ] Results shared (if needed)

---

## Additional Test Types (Optional)

### Stress Test
- [ ] Stress test executed (`k6 run stress-test.js`)
- [ ] Breaking point identified
- [ ] System behavior at 200 users documented

### Spike Test
- [ ] Spike test executed (`k6 run spike-test.js`)
- [ ] Recovery from spike documented
- [ ] Spike handling behavior noted

### Soak Test (Only if time permits)
- [ ] Soak test executed (`k6 run soak-test.js`)
- [ ] Memory leaks checked
- [ ] Long-term stability documented

---

## Final Submission Checklist

### Files to Include
- [ ] Completed `k6-load-test-analysis.md`
- [ ] All screenshot files in `screenshots/` directory
- [ ] Test result JSON files (optional)
- [ ] All test scripts (already in repository)

### Documentation Quality
- [ ] All sections completed
- [ ] Metrics are accurate
- [ ] Analysis is thorough
- [ ] Recommendations are actionable
- [ ] Grammar and spelling checked
- [ ] Formatting is consistent

### Verification
- [ ] All screenshots are visible
- [ ] All links work (if any)
- [ ] Numbers make sense
- [ ] Conclusions match data
- [ ] Document is ready for submission

---

## Quick Command Reference

### Installation
```powershell
choco install k6 -y
k6 version
```

### Start Backend
```powershell
cd ..\
.\realworld-server.exe
```

### Create Test User
```powershell
.\create-test-user.ps1
```

### Verify Setup
```powershell
.\verify-setup.ps1
```

### Run Tests
```powershell
# Quick test
k6 run quick-test.js

# Load test (local)
k6 run load-test.js

# Load test with results
k6 run --out json=results/load-test-results.json load-test.js

# Load test on k6 Cloud
k6 cloud load-test.js
```

### Open Monitoring Tools
```powershell
# Task Manager
Ctrl+Shift+Esc

# Resource Monitor
resmon

# Performance Monitor
perfmon
```

---

## Time Estimates

- **Setup (first time)**: 15-20 minutes
- **Quick test**: 2 minutes
- **Load test**: 16 minutes
- **Stress test**: 30 minutes
- **Spike test**: 8 minutes
- **Analysis and documentation**: 30-60 minutes
- **Total time (minimum)**: ~1-1.5 hours

---

## Success Criteria

Your assignment is complete when:

✅ All tests run successfully without major errors
✅ Thresholds are evaluated (pass or fail documented)
✅ All required screenshots captured
✅ Analysis document fully completed
✅ Metrics are documented accurately
✅ Recommendations are provided
✅ Ready for submission

---

## Tips for Success

1. **Start with quick-test.js** to verify everything works
2. **Use k6 Cloud** for the best dashboards and screenshots
3. **Monitor resources** - keep Task Manager open during tests
4. **Take screenshots immediately** - capture while test is running
5. **Document as you go** - fill in analysis while results are fresh
6. **Run tests multiple times** if results seem inconsistent
7. **Check backend logs** if you see errors
8. **Ask for help** if stuck - refer to documentation

Good luck! 🚀
