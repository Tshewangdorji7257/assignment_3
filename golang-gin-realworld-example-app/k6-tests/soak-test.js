import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL } from './config.js';

// Soak test - use environment variable for duration
// For assignment: 30 minutes, For production: 3 hours
const SOAK_DURATION = __ENV.SOAK_DURATION || '30m'; // Default 30 min for assignment

export const options = {
  stages: [
    { duration: '2m', target: 50 },        // Ramp up
    { duration: SOAK_DURATION, target: 50 }, // Stay at load (30m or 3h)
    { duration: '2m', target: 0 },         // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  console.log('⏰ Starting Soak Test - Long Duration Stability');
  console.log(`📊 Will run for ${SOAK_DURATION} at 50 concurrent users`);
  console.log('🔍 Monitoring for memory leaks and degradation');
}

export default function () {
  // Realistic user behavior over extended period
  
  // Test ping endpoint
  http.get('http://localhost:8080/api/ping');
  sleep(3);

  // Browse articles
  let response = http.get(`${BASE_URL}/articles`);
  check(response, {
    'articles responds': (r) => r.status === 200 || r.status === 422,
  });
  sleep(2);

  // Check tags
  response = http.get(`${BASE_URL}/tags`);
  check(response, {
    'tags responds': (r) => r.status === 200 || r.status === 422,
  });
  sleep(3);
  
  // Longer sleep to simulate realistic user behavior
  sleep(5);
}

export function teardown(data) {
  console.log('✅ Soak test completed!');
  console.log('📊 Check for memory leaks and performance degradation in results');
}
