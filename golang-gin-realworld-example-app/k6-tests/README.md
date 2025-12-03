# k6 Performance Testing Suite - README

## Overview
This directory contains k6 performance tests for the RealWorld example app backend API.

## Prerequisites

1. **Install k6**:
   - **Windows**: `choco install k6`
   - **macOS**: `brew install k6`
   - **Linux**: See installation instructions in the assignment

2. **Backend Server**: Ensure the backend is running on `http://localhost:8080`

3. **Test User**: Create a test user with:
   - Email: `test@example.com`
   - Password: `password`

## Test Files

- **`config.js`**: Configuration file with base URL, thresholds, and test user credentials
- **`helpers.js`**: Helper functions for authentication and API calls
- **`load-test.js`**: Standard load test (16 minutes, up to 50 VUs)
- **`stress-test.js`**: Stress test (30 minutes, up to 200 VUs)
- **`spike-test.js`**: Spike test (8 minutes, sudden traffic spikes)
- **`soak-test.js`**: Soak/endurance test (3+ hours, sustained load)
- **`run-tests.ps1`**: PowerShell script to run tests easily

## Quick Start

### Option 1: Using the PowerShell Script (Recommended for Windows)

```powershell
# Navigate to k6-tests directory
cd k6-tests

# Run the test script
.\run-tests.ps1
```

The script will:
- Check if k6 is installed
- Verify backend is running
- Present a menu to select which test to run
- Save results automatically

### Option 2: Running Tests Manually

```powershell
# Navigate to k6-tests directory
cd k6-tests

# Run load test
k6 run load-test.js

# Run with JSON output for analysis
k6 run --out json=results/load-test-results.json load-test.js

# Run on k6 Cloud (requires account)
k6 cloud load-test.js
```

## Test Types

### 1. Load Test (load-test.js)
- **Duration**: 16 minutes
- **Peak VUs**: 50
- **Purpose**: Test normal load patterns
- **Stages**:
  - Ramp up to 10 users (2 min)
  - Stay at 10 users (5 min)
  - Ramp up to 50 users (2 min)
  - Stay at 50 users (5 min)
  - Ramp down (2 min)

### 2. Stress Test (stress-test.js)
- **Duration**: 30 minutes
- **Peak VUs**: 200
- **Purpose**: Find system breaking point
- **Stages**: Gradually increases to 200 concurrent users

### 3. Spike Test (spike-test.js)
- **Duration**: 8 minutes
- **Peak VUs**: 200
- **Purpose**: Test sudden traffic spikes
- **Stages**: Quick ramp from 10 to 200 users and back

### 4. Soak Test (soak-test.js)
- **Duration**: 3+ hours
- **Peak VUs**: 20
- **Purpose**: Test for memory leaks and long-term stability
- **Note**: Only run this when you can monitor for several hours

## Before Running Tests

### 1. Start the Backend Server

```powershell
# Navigate to backend directory
cd golang-gin-realworld-example-app

# Run the server
.\realworld-server.exe
# OR
go run .
```

### 2. Create Test User

You can use the API or create manually. Example using curl:

```powershell
curl -X POST http://localhost:8080/api/users `
  -H "Content-Type: application/json" `
  -d '{
    "user": {
      "username": "testuser",
      "email": "test@example.com",
      "password": "password"
    }
  }'
```

### 3. Verify API is Accessible

```powershell
curl http://localhost:8080/api/tags
```

## Analyzing Results

### Terminal Output
k6 provides real-time metrics during test execution:
- **VUs**: Number of virtual users
- **http_reqs**: Total HTTP requests
- **http_req_duration**: Response time statistics
- **http_req_failed**: Failed request percentage

### JSON Output
Results are saved in JSON format for detailed analysis:
```powershell
k6 run --out json=results/load-test-results.json load-test.js
```

### k6 Cloud (Recommended)
For the best analysis experience, run on k6 Cloud:

1. Sign up at https://app.k6.io/
2. Get your API token
3. Run: `k6 cloud load-test.js`
4. View detailed dashboards and graphs online

## Key Metrics to Monitor

### Response Time
- **Average**: Overall response time
- **p95**: 95% of requests complete within this time
- **p99**: 99% of requests complete within this time
- **Max**: Worst-case response time

### Throughput
- **http_reqs**: Total requests
- **RPS**: Requests per second

### Error Rate
- **http_req_failed**: Percentage of failed requests
- Target: < 1%

### Checks
- Success rate of assertions in the test

## Thresholds

Tests are configured with these default thresholds:

```javascript
{
  http_req_duration: ['p(95)<500'],  // 95% under 500ms
  http_req_failed: ['rate<0.01']     // < 1% errors
}
```

If thresholds are not met, k6 will exit with a non-zero code.

## Monitored Endpoints

The tests exercise these endpoints:

1. **GET /api/articles** - List articles
2. **GET /api/tags** - Get tags
3. **GET /api/user** - Get current user
4. **POST /api/articles** - Create article
5. **GET /api/articles/:slug** - Get single article
6. **POST /api/articles/:slug/favorite** - Favorite article

## Server Monitoring

While tests run, monitor server resources:

### Windows - Task Manager
- Open Task Manager (Ctrl+Shift+Esc)
- Monitor CPU, Memory, Disk, Network

### Windows - Performance Monitor
```powershell
perfmon
```

### Resource Monitor
```powershell
resmon
```

## Troubleshooting

### Error: "Backend not accessible"
- Verify backend is running: `curl http://localhost:8080/api/tags`
- Check firewall settings
- Verify port 8080 is not in use

### Error: "Login failed"
- Create test user first
- Verify credentials in `config.js`
- Check backend logs

### High Error Rate
- Backend might be overloaded
- Check server resources
- Reduce virtual users
- Check for database issues

### k6 Command Not Found
- Install k6: `choco install k6` (Windows)
- Restart terminal after installation
- Verify: `k6 version`

## Report Generation

After running tests, fill in `k6-load-test-analysis.md` with:

1. **Test metrics** from k6 output
2. **Screenshots** of terminal output
3. **k6 Cloud dashboard** screenshots (if used)
4. **Server monitoring** data
5. **Analysis** of results
6. **Recommendations** for optimization

### Screenshots to Capture

1. k6 terminal output during test execution
2. k6 final summary statistics
3. k6 Cloud dashboard (if used)
4. Task Manager showing CPU/Memory during peak load
5. Any error messages or warnings

Save screenshots in `./screenshots/` directory.

## Example Test Run

```powershell
PS C:\...\k6-tests> k6 run load-test.js

          /\      |‾‾| /‾‾/   /‾‾/
     /\  /  \     |  |/  /   /  /
    /  \/    \    |     (   /   ‾‾\
   /          \   |  |\  \ |  (‾)  |
  / __________ \  |__| \__\ \_____/ .io

  execution: local
     script: load-test.js
     output: -

  scenarios: (100.00%) 1 scenario, 50 max VUs, 16m30s max duration
           * default: Up to 50 VUs for 16m0s over 5 stages

running (16m00.0s), 00/50 VUs, 5000 complete and 0 interrupted iterations
default ✓ [======================================] 00/50 VUs  16m0s

     ✓ articles list status is 200
     ✓ articles list has data
     ✓ tags status is 200
     ...

     checks.........................: 99.50% ✓ 29850    ✗ 150
     data_received..................: 45 MB  47 kB/s
     data_sent......................: 12 MB  13 kB/s
     http_req_duration..............: avg=125ms min=10ms med=98ms max=2s p(90)=250ms p(95)=380ms
     http_req_failed................: 0.50%  ✓ 25      ✗ 4975
     http_reqs......................: 5000   5.2/s
     iterations.....................: 5000   5.2/s
```

## Best Practices

1. **Start small**: Run quick tests first before long tests
2. **Monitor server**: Always monitor server resources during tests
3. **Baseline first**: Establish baseline performance before making changes
4. **One test at a time**: Don't run multiple tests simultaneously
5. **Consistent environment**: Use same environment for comparable results
6. **Document everything**: Record all metrics and observations
7. **Clean between tests**: Clear test data between test runs if needed

## k6 Cloud Instructions

### Setup k6 Cloud Account

1. Go to https://app.k6.io/account/register
2. Sign up for free account
3. Get API token from https://app.k6.io/account/api-token
4. Login: `k6 login cloud`

### Run Test on Cloud

```powershell
# Run test on k6 Cloud
k6 cloud load-test.js

# View results
# Open URL provided in terminal output
```

### Benefits of k6 Cloud

- Detailed performance graphs
- Real-time monitoring
- Historical comparison
- Team collaboration
- PDF report generation
- Scheduled test runs

## Additional Resources

- [k6 Documentation](https://k6.io/docs/)
- [k6 Cloud](https://app.k6.io/)
- [k6 Test Types](https://k6.io/docs/test-types/introduction/)
- [k6 Thresholds](https://k6.io/docs/using-k6/thresholds/)
- [k6 Metrics](https://k6.io/docs/using-k6/metrics/)

## Support

For issues or questions:
1. Check k6 documentation
2. Review test configuration
3. Verify backend is running correctly
4. Check server logs for errors
