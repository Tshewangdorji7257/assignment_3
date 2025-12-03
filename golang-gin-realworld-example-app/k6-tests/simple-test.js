import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL } from './config.js';

// Simple test without authentication - tests public endpoints only
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 10 },    // Stay at 10 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.1'],
  },
};

export default function () {
  // Test public endpoint - ping
  let response = http.get('http://localhost:8080/api/ping');
  check(response, {
    'ping status is 200': (r) => r.status === 200,
    'ping has message': (r) => r.json('message') === 'pong',
  });
  sleep(0.5);

  // Test public articles endpoint (no auth required)
  response = http.get(`${BASE_URL}/articles`);
  check(response, {
    'articles endpoint responds': (r) => r.status === 200 || r.status === 422,
  });
  sleep(0.5);

  // Test tags endpoint (no auth required)
  response = http.get(`${BASE_URL}/tags`);
  check(response, {
    'tags endpoint responds': (r) => r.status === 200 || r.status === 422,
  });
  sleep(0.5);
}

export function teardown(data) {
  console.log('✅ Simple load test completed!');
}
