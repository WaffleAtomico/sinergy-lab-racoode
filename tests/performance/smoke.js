import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 2,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
  },
};

// Public read-only routes only: /api/projects needs auth, POST routes mutate data.
// One API route keeps us under the 100 req/min per-IP rate limit in src/utils/rate-limiter.ts.
// INCLUDE_API=false skips DB-backed routes, which are meaningless with a placeholder database.
const PUBLIC_PATHS = __ENV.INCLUDE_API === 'false' ? ['/'] : ['/', '/api/careers'];

export default function () {
  for (const path of PUBLIC_PATHS) {
    const res = http.get(`${BASE_URL}${path}`);
    check(res, {
      [`${path} responds 200`]: (r) => r.status === 200,
    });
  }

  sleep(1);
}
