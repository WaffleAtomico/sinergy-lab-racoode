import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest, NextResponse } from 'next/server';
import { middleware, config } from '../../src/middleware/middleware';

const { mockRateLimit, mockCors } = vi.hoisted(() => ({
  mockRateLimit: vi.fn(),
  mockCors: vi.fn(),
}));

vi.mock('../../src/utils/rate-limiter', () => ({ rateLimit: mockRateLimit }));
vi.mock('../../src/middleware/cors', () => ({ cors: mockCors }));

function requestWith(pathname: string, headers: Record<string, string> = {}): NextRequest {
  return {
    headers: new Headers(headers),
    method: 'GET',
    nextUrl: { pathname },
  } as unknown as NextRequest;
}

describe('global middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRateLimit.mockReturnValue(undefined);
    mockCors.mockReturnValue({ source: 'cors' });
  });

  it('returns the rate limit response when the client is throttled', () => {
    const throttled = { status: 429 } as unknown as NextResponse;
    mockRateLimit.mockReturnValue(throttled);

    const response = middleware(requestWith('/api/projects'));

    expect(response).toBe(throttled);
    expect(mockCors).not.toHaveBeenCalled();
  });

  it('applies CORS to public API routes', () => {
    const corsResponse = { source: 'cors' } as unknown as NextResponse;
    mockCors.mockReturnValue(corsResponse);

    const response = middleware(requestWith('/api/skills'));

    expect(response).toBe(corsResponse);
    expect(mockCors).toHaveBeenCalled();
  });

  it('rejects protected routes without an authorization header', async () => {
    const response = middleware(requestWith('/api/projects/1'));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ message: 'Unauthorized' });
  });

  it('allows protected routes when an authorization header is present', () => {
    const corsResponse = { source: 'cors' } as unknown as NextResponse;
    mockCors.mockReturnValue(corsResponse);

    const response = middleware(requestWith('/api/projects/1', { authorization: 'Bearer token' }));

    expect(response).toBe(corsResponse);
  });

  it('only matches API routes', () => {
    expect(config.matcher).toEqual(['/api/:path*']);
  });
});
