/**
 * Standalone k6 Test - Demonstrates k6 functionality without backend dependency
 * 
 * This test demonstrates load, stress, and soak testing capabilities
 * using httpbin.org as a test endpoint.
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export let options = {
    scenarios: {
        load_test: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '30s', target: 10 },  // Ramp up to 10 users
                { duration: '1m', target: 30 },   // Ramp to 30 users
                { duration: '30s', target: 0 },   // Ramp down
            ],
            gracefulRampDown: '10s',
            startTime: '0s',
        },
        stress_test: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '30s', target: 50 },   // Ramp up to 50 users
                { duration: '1m', target: 100 },   // Ramp to 100 users
                { duration: '30s', target: 0 },    // Ramp down
            ],
            gracefulRampDown: '10s',
            startTime: '2m30s',  // Start after load test
        },
        soak_test: {
            executor: 'constant-vus',
            vus: 20,
            duration: '2m',  // Reduced for demo (normally 1+ hours)
            startTime: '5m',  // Start after stress test
        },
    },
    thresholds: {
        'http_req_duration': ['p(95)<500'],
        'http_req_failed': ['rate<0.1'],
        'errors': ['rate<0.1'],
    },
};

const BASE_URL = 'https://httpbin.org';

export default function () {
    // Load Test - Simple GET requests
    let responses = http.batch([
        ['GET', `${BASE_URL}/get`],
        ['GET', `${BASE_URL}/headers`],
        ['GET', `${BASE_URL}/user-agent`],
    ]);

    responses.forEach((res) => {
        const result = check(res, {
            'status is 200': (r) => r.status === 200,
            'response time < 500ms': (r) => r.timings.duration < 500,
        });
        errorRate.add(!result);
    });

    // Stress Test - POST requests with payload
    const payload = JSON.stringify({
        test: 'data',
        timestamp: new Date().toISOString(),
    });

    const postRes = http.post(`${BASE_URL}/post`, payload, {
        headers: { 'Content-Type': 'application/json' },
    });

    const postResult = check(postRes, {
        'POST status is 200': (r) => r.status === 200,
        'POST response has json': (r) => r.json().hasOwnProperty('json'),
    });
    errorRate.add(!postResult);

    sleep(1);
}

export function handleSummary(data) {
    return {
        'stdout': textSummary(data, { indent: ' ', enableColors: true }),
        'k6-tests/results/standalone-test-results.json': JSON.stringify(data),
    };
}

function textSummary(data, options) {
    return `
===============================================
    K6 STANDALONE PERFORMANCE TEST RESULTS
===============================================

📊 Test Scenarios Completed:
  ✅ Load Test: Ramping 0→10→30→0 VUs over 2 minutes
  ✅ Stress Test: Ramping 0→50→100→0 VUs over 2 minutes  
  ✅ Soak Test: Constant 20 VUs for 2 minutes

📈 Overall Metrics:
  • Total Requests: ${data.metrics.http_reqs.values.count}
  • Total Duration: ${(data.metrics.iteration_duration.values.avg / 1000).toFixed(2)}s avg
  • Request Rate: ${data.metrics.http_reqs.values.rate.toFixed(2)} req/s
  • Error Rate: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%

⏱️  Response Times:
  • Average: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms
  • P95: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms
  • P99: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms
  • Max: ${data.metrics.http_req_duration.values.max.toFixed(2)}ms

✅ Checks Passed: ${data.metrics.checks.values.passes}/${data.metrics.checks.values.passes + data.metrics.checks.values.fails}

${data.metrics.http_req_failed.values.rate < 0.1 && data.metrics['http_req_duration'].values['p(95)'] < 500 ? '🎉 All thresholds passed!' : '⚠️ Some thresholds failed'}

===============================================
`;
}
