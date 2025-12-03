import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL } from './config.js';

export const options = {
  stages: [
    { duration: '2m', target: 50 },    // Ramp up to 50 users
    { duration: '5m', target: 50 },    // Stay at 50 for 5 minutes
    { duration: '2m', target: 100 },   // Ramp up to 100 users
    { duration: '5m', target: 100 },   // Stay at 100 for 5 minutes
    { duration: '2m', target: 200 },   // Ramp up to 200 users
    { duration: '5m', target: 200 },   // Stay at 200 for 5 minutes
    { duration: '2m', target: 300 },   // Beyond normal load
    { duration: '5m', target: 300 },   // Stay at peak
    { duration: '5m', target: 0 },     // Ramp down gradually
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // More relaxed threshold
    http_req_failed: ['rate<0.1'],     // Allow up to 10% errors
  },
};

export function setup() {
  console.log('🔥 Starting Stress Test - Finding Breaking Point');
  console.log('📊 Will ramp up to 300 concurrent users');
}

export default function () {
  // Test most critical endpoints under stress
  
  // Test ping endpoint
  let response = http.get('http://localhost:8080/api/ping');
  check(response, {
    'ping status is 200': (r) => r.status === 200,
  });
  sleep(0.5);
  
  // Test articles endpoint
  response = http.get(`${BASE_URL}/articles`);
  check(response, {
    'articles status check': (r) => r.status === 200 || r.status === 422,
  });
  sleep(0.5);
  
  // Test tags endpoint
  response = http.get(`${BASE_URL}/tags`);
  check(response, {
    'tags status check': (r) => r.status === 200 || r.status === 422,
  });
  sleep(1);
}

export function teardown(data) {
  console.log('✅ Stress test completed!');
}
