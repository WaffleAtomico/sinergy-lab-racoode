import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<1500', 'p(99)<2500'],
  },
};

// Home page only: /api/* is capped at 100 req/min per IP, which this ramp would trip.
const PUBLIC_PATHS = ['/'];

export default function () {
  for (const path of PUBLIC_PATHS) {
    const res = http.get(`${BASE_URL}${path}`);
    check(res, {
      [`${path} responds 200`]: (r) => r.status === 200,
      [`${path} has a body`]: (r) => r.body && r.body.length > 0,
    });
  }

  sleep(1);
}
