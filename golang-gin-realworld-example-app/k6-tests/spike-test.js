import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';

export const options = {
  stages: [
    { duration: '10s', target: 10 },    // Normal load
    { duration: '30s', target: 10 },    // Stable
    { duration: '10s', target: 500 },   // Sudden spike!
    { duration: '3m', target: 500 },    // Stay at spike
    { duration: '10s', target: 10 },    // Back to normal
    { duration: '3m', target: 10 },     // Recovery period
    { duration: '10s', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'], // Very relaxed for spike
    http_req_failed: ['rate<0.2'],     // Allow 20% error rate during spike
  },
};

export function setup() {
  console.log('⚡ Starting Spike Test - Sudden Traffic Surge');
  console.log('📈 Will spike from 10 to 500 users instantly');
}

export default function () {
  // Test system response to sudden load
  const response = http.get('http://localhost:8080/api/ping');
  check(response, {
    'status is 200': (r) => r.status === 200,
  });
  
  // Also test articles endpoint
  const articlesResp = http.get(`${BASE_URL}/articles`);
  check(articlesResp, {
    'articles responds': (r) => r.status === 200 || r.status === 422,
  });
}

export function teardown(data) {
  console.log('✅ Spike test completed!');
}
