import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL } from './config.js';
import { getAuthHeaders } from './helpers.js';

// Quick test version - only 2 minutes for rapid testing
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 10 },    // Stay at 10 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  console.log('🚀 Starting Quick Load Test (2 minutes)');
  console.log('📝 Creating test session...');
  
  const loginRes = http.post(`${BASE_URL}/users/login`, JSON.stringify({
    user: {
      email: 'test@example.com',
      password: 'password'
    }
  }), {
    headers: { 'Content-Type': 'application/json' }
  });

  if (loginRes.status !== 200) {
    console.error('❌ Login failed! Please ensure test user exists.');
    console.error('Run: .\\create-test-user.ps1');
    throw new Error('Setup failed: Cannot login test user');
  }

  console.log('✅ Test user authenticated');
  return { token: loginRes.json('user.token') };
}

export default function (data) {
  const authHeaders = getAuthHeaders(data.token);

  // Test 1: Get articles list
  let response = http.get(`${BASE_URL}/articles`, authHeaders);
  check(response, {
    'articles list status is 200': (r) => r.status === 200,
    'articles list has data': (r) => r.json('articles') !== null,
  });
  sleep(0.5);

  // Test 2: Get tags
  response = http.get(`${BASE_URL}/tags`, authHeaders);
  check(response, {
    'tags status is 200': (r) => r.status === 200,
  });
  sleep(0.5);

  // Test 3: Get current user
  response = http.get(`${BASE_URL}/user`, authHeaders);
  check(response, {
    'current user status is 200': (r) => r.status === 200,
  });
  sleep(0.5);
}

export function teardown(data) {
  console.log('🏁 Quick Load Test completed!');
}
