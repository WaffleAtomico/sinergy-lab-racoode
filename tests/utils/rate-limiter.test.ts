import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('next/server', () => {
  class NextResponse {
    status: number;

    constructor(public body: string, init?: { status?: number }) {
      this.status = init?.status ?? 200;
    }
  }

  return { NextResponse };
});

type RateLimitRequest = Parameters<
  typeof import('../../src/utils/rate-limiter').rateLimit
>[0];

function requestWith(headers: Record<string, string> = {}): RateLimitRequest {
  return { headers: new Headers(headers) } as unknown as RateLimitRequest;
}

async function loadRateLimit() {
  const rateLimiterModule = await import('../../src/utils/rate-limiter');
  return rateLimiterModule.rateLimit;
}

describe('rateLimit', () => {
  beforeEach(() => {
    // Rate limit state lives at module scope, so reload it for every test.
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows requests below the limit', async () => {
    const rateLimit = await loadRateLimit();
    const request = requestWith({ 'x-forwarded-for': '10.0.0.1' });

    for (let i = 0; i < 100; i += 1) {
      expect(rateLimit(request)).toBeUndefined();
    }
  });

  it('blocks requests over the limit with a 429 response', async () => {
    const rateLimit = await loadRateLimit();
    const request = requestWith({ 'x-forwarded-for': '10.0.0.2' });

    for (let i = 0; i < 100; i += 1) {
      rateLimit(request);
    }

    const response = rateLimit(request);

    expect(response).toBeDefined();
    expect(response?.status).toBe(429);
    expect(response?.body).toBe('Too many requests');
  });

  it('keeps a separate bucket per IP address', async () => {
    const rateLimit = await loadRateLimit();
    const firstClient = requestWith({ 'x-forwarded-for': '10.0.0.3' });
    const secondClient = requestWith({ 'x-forwarded-for': '10.0.0.4' });

    for (let i = 0; i < 100; i += 1) {
      rateLimit(firstClient);
    }

    expect(rateLimit(firstClient)?.status).toBe(429);
    expect(rateLimit(secondClient)).toBeUndefined();
  });

  it('uses x-real-ip when x-forwarded-for is absent', async () => {
    const rateLimit = await loadRateLimit();
    const request = requestWith({ 'x-real-ip': '10.0.0.5' });

    for (let i = 0; i < 100; i += 1) {
      rateLimit(request);
    }

    expect(rateLimit(request)?.status).toBe(429);
  });

  it('groups requests without an IP header under anonymous', async () => {
    const rateLimit = await loadRateLimit();
    const request = requestWith();

    for (let i = 0; i < 100; i += 1) {
      rateLimit(request);
    }

    expect(rateLimit(request)?.status).toBe(429);
  });

  it('allows requests again once the time window expires', async () => {
    const rateLimit = await loadRateLimit();
    const request = requestWith({ 'x-forwarded-for': '10.0.0.6' });

    for (let i = 0; i < 100; i += 1) {
      rateLimit(request);
    }

    expect(rateLimit(request)?.status).toBe(429);

    vi.advanceTimersByTime(60_001);

    expect(rateLimit(request)).toBeUndefined();
  });
});
