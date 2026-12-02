import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest, NextResponse } from 'next/server';
import { middleware, config } from '../../src/middleware/middleware';

const { mockRateLimit, mockCors, mockGetUser } = vi.hoisted(() => ({
  mockRateLimit: vi.fn(),
  mockCors: vi.fn(),
  mockGetUser: vi.fn(),
}));

vi.mock('../../src/utils/rate-limiter', () => ({ rateLimit: mockRateLimit }));
vi.mock('../../src/middleware/cors', () => ({ cors: mockCors }));
vi.mock('../../src/lib/supabase', () => ({
  db: { auth: { getUser: mockGetUser } },
}));

function requestWith(
  pathname: string,
  headers: Record<string, string> = {},
  method = 'GET'
): NextRequest {
  return {
    headers: new Headers(headers),
    method,
    nextUrl: { pathname },
  } as unknown as NextRequest;
}

describe('global middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRateLimit.mockReturnValue(undefined);
    mockCors.mockReturnValue({ source: 'cors' });
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
  });

  it('returns the rate limit response when the client is throttled', async () => {
    const throttled = { status: 429 } as unknown as NextResponse;
    mockRateLimit.mockReturnValue(throttled);

    const response = await middleware(requestWith('/api/projects'));

    expect(response).toBe(throttled);
    expect(mockCors).not.toHaveBeenCalled();
  });

  it('applies CORS to public API routes', async () => {
    const corsResponse = { source: 'cors' } as unknown as NextResponse;
    mockCors.mockReturnValue(corsResponse);

    const response = await middleware(requestWith('/api/skills'));

    expect(response).toBe(corsResponse);
    expect(mockCors).toHaveBeenCalled();
  });

  it('keeps project reads public', async () => {
    const corsResponse = { source: 'cors' } as unknown as NextResponse;
    mockCors.mockReturnValue(corsResponse);

    const response = await middleware(requestWith('/api/projects'));

    expect(response).toBe(corsResponse);
    expect(mockGetUser).not.toHaveBeenCalled();
  });

  it('rejects project writes without an authorization header', async () => {
    const response = await middleware(requestWith('/api/projects', {}, 'POST'));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ message: 'Unauthorized' });
  });

  it('rejects project writes when the token is not valid', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'invalid JWT' } });

    const response = await middleware(
      requestWith('/api/projects', { authorization: 'Bearer fake' }, 'POST')
    );

    expect(response.status).toBe(401);
    expect(mockGetUser).toHaveBeenCalledWith('fake');
  });

  it('allows project writes when Supabase validates the token', async () => {
    const corsResponse = { source: 'cors' } as unknown as NextResponse;
    mockCors.mockReturnValue(corsResponse);

    const response = await middleware(
      requestWith('/api/projects', { authorization: 'Bearer valid' }, 'POST')
    );

    expect(response).toBe(corsResponse);
    expect(mockGetUser).toHaveBeenCalledWith('valid');
  });

  it('only matches API routes', () => {
    expect(config.matcher).toEqual(['/api/:path*']);
  });
});
