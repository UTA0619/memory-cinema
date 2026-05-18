/**
 * k6 load test script for MemoryCinema public API.
 *
 * Prerequisites:
 *   brew install k6     # macOS
 *   # or: https://k6.io/docs/getting-started/installation/
 *
 * Run:
 *   k6 run scripts/load-test.js
 *
 * With env overrides:
 *   k6 run -e BASE_URL=https://memorycinema.app -e TOKEN=<jwt> scripts/load-test.js
 */

import http from 'k6/http'
import { check, sleep } from 'k6'
import { Rate, Trend } from 'k6/metrics'

// ---------------------------------------------------------------------------
// Custom metrics
// ---------------------------------------------------------------------------
const errorRate = new Rate('errors')
const memoriesLatency = new Trend('memories_list_latency', true)
const shareLatency = new Trend('share_page_latency', true)

// ---------------------------------------------------------------------------
// Test configuration
// ---------------------------------------------------------------------------
export const options = {
  stages: [
    // Ramp up to 200 VUs over 1 minute
    { duration: '1m', target: 200 },
    // Ramp up to 1 000 VUs over 3 minutes
    { duration: '3m', target: 1000 },
    // Hold at 1 000 VUs for 5 minutes
    { duration: '5m', target: 1000 },
    // Ramp down
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    // 95th-percentile response time < 2 s
    http_req_duration: ['p(95)<2000'],
    // Error rate < 1 %
    errors: ['rate<0.01'],
    // Custom latency thresholds
    memories_list_latency: ['p(99)<3000'],
    share_page_latency: ['p(95)<1500'],
  },
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'
const TOKEN = __ENV.TOKEN || ''

const authHeaders = TOKEN
  ? { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }
  : { 'Content-Type': 'application/json' }

// ---------------------------------------------------------------------------
// Main virtual-user scenario
// ---------------------------------------------------------------------------
export default function () {
  // 1. Health check
  const healthRes = http.get(`${BASE_URL}/api/cron/health-check`)
  check(healthRes, { 'health OK': (r) => r.status === 200 })
  errorRate.add(healthRes.status !== 200)

  sleep(0.5)

  // 2. List memories (authenticated route)
  if (TOKEN) {
    const memoriesStart = Date.now()
    const memoriesRes = http.get(`${BASE_URL}/api/memories`, { headers: authHeaders })
    memoriesLatency.add(Date.now() - memoriesStart)
    check(memoriesRes, {
      'memories list 200': (r) => r.status === 200,
      'memories list has data': (r) => r.body.length > 0,
    })
    errorRate.add(memoriesRes.status !== 200)
  }

  sleep(1)

  // 3. Public share page (unauthenticated)
  const shareToken = __ENV.SHARE_TOKEN || 'test-share-token'
  const shareStart = Date.now()
  const shareRes = http.get(`${BASE_URL}/share/${shareToken}`)
  shareLatency.add(Date.now() - shareStart)
  check(shareRes, { 'share page 200 or 404': (r) => r.status === 200 || r.status === 404 })
  errorRate.add(shareRes.status >= 500)

  sleep(1)
}

// ---------------------------------------------------------------------------
// Setup / teardown hooks (optional)
// ---------------------------------------------------------------------------
export function setup() {
  console.log(`Load test starting against: ${BASE_URL}`)
  console.log(`Authenticated: ${TOKEN ? 'yes' : 'no (public endpoints only)'}`)
}

export function teardown(data) {
  console.log('Load test complete.')
}
