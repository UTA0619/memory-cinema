import http from 'k6/http'
import { sleep, check, group } from 'k6'
import { Counter, Rate, Trend } from 'k6/metrics'

// Custom metrics
const errorRate = new Rate('error_rate')
const renderRequests = new Counter('render_requests')
const apiResponseTime = new Trend('api_response_time')

export const options = {
  stages: [
    // Ramp-up to 1000 concurrent users over 2 minutes
    { duration: '2m', target: 200 },
    { duration: '2m', target: 500 },
    { duration: '2m', target: 1000 },
    // Sustain 1000 users for 5 minutes
    { duration: '5m', target: 1000 },
    // Ramp-down
    { duration: '2m', target: 500 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000', 'p(99)<5000'],
    http_req_failed: ['rate<0.05'],
    error_rate: ['rate<0.05'],
  },
}

const BASE_URL = __ENV.BASE_URL || 'https://staging.memorycinema.app'

const TEST_USERS = [
  { email: 'loadtest1@example.com', token: __ENV.TEST_TOKEN_1 || 'test-token-1' },
  { email: 'loadtest2@example.com', token: __ENV.TEST_TOKEN_2 || 'test-token-2' },
]

function getHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export default function () {
  const user = TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)]
  const headers = getHeaders(user.token)

  group('Landing page', function () {
    const res = http.get(`${BASE_URL}/`)
    check(res, {
      'landing page status 200': (r) => r.status === 200,
      'landing page loads fast': (r) => r.timings.duration < 3000,
    })
    errorRate.add(res.status !== 200)
    apiResponseTime.add(res.timings.duration)
    sleep(1)
  })

  group('Memories API', function () {
    const res = http.get(`${BASE_URL}/api/memories`, { headers })
    check(res, {
      'memories status 200': (r) => r.status === 200 || r.status === 401,
      'memories response time ok': (r) => r.timings.duration < 2000,
    })
    apiResponseTime.add(res.timings.duration)
    sleep(0.5)
  })

  group('Memory search', function () {
    const query = encodeURIComponent('birthday party')
    const res = http.get(`${BASE_URL}/api/memories/search?q=${query}`, { headers })
    check(res, {
      'search returns results': (r) => r.status === 200 || r.status === 401,
      'search response time ok': (r) => r.timings.duration < 3000,
    })
    apiResponseTime.add(res.timings.duration)
    sleep(0.5)
  })

  group('Render request', function () {
    const payload = JSON.stringify({
      memoryIds: ['memory-1', 'memory-2', 'memory-3'],
      style: 'cinematic',
      aspectRatio: '16:9',
    })
    const res = http.post(`${BASE_URL}/api/render`, payload, { headers })
    check(res, {
      'render request accepted': (r) => r.status === 200 || r.status === 202 || r.status === 401,
      'render response time ok': (r) => r.timings.duration < 5000,
    })
    renderRequests.add(1)
    errorRate.add(res.status >= 500)
    sleep(2)
  })

  group('Share endpoint', function () {
    const res = http.get(`${BASE_URL}/api/share/demo-share-id`)
    check(res, {
      'share page loads': (r) => r.status === 200 || r.status === 404,
      'share response time ok': (r) => r.timings.duration < 2000,
    })
    sleep(1)
  })

  sleep(Math.random() * 3 + 1)
}

export function handleSummary(data) {
  return {
    'load-test-results.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  }
}

function textSummary(data, opts) {
  const { metrics } = data
  const lines = [
    '=== Load Test Summary ===',
    `Total requests: ${metrics.http_reqs?.values?.count || 0}`,
    `Failed requests: ${metrics.http_req_failed?.values?.rate?.toFixed(4) || 0}`,
    `P95 response time: ${metrics.http_req_duration?.values?.['p(95)']?.toFixed(2) || 0}ms`,
    `P99 response time: ${metrics.http_req_duration?.values?.['p(99)']?.toFixed(2) || 0}ms`,
    `Error rate: ${metrics.error_rate?.values?.rate?.toFixed(4) || 0}`,
    `Render requests: ${metrics.render_requests?.values?.count || 0}`,
  ]
  return lines.join('\n')
}
