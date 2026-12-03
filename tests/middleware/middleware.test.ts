import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest, NextResponse } from 'next/server';
import { proxy, config } from '../../src/proxy';

const mocks = vi.hoisted(() => ({
  rateLimit: vi.fn(),
  cors: vi.fn(),
  createServerClient: vi.fn(),
  getClaims: vi.fn(),
}));

vi.mock('../../src/utils/rate-limiter', () => ({ rateLimit: mocks.rateLimit }));
vi.mock('../../src/middleware/cors', () => ({ cors: mocks.cors }));
vi.mock('../../src/lib/supabase/env', () => ({
  supabaseUrl: 'https://example.supabase.co',
  supabaseKey: 'publishable-key',
}));
vi.mock('@supabase/ssr', () => ({
  createServerClient: mocks.createServerClient,
}));

function requestWith(
  pathname: string,
  method = 'GET',
  headers: Record<string, string> = {}
): NextRequest {
  return {
    headers: new Headers(headers),
    method,
    nextUrl: { pathname },
    cookies: { getAll: () => [], set: vi.fn() },
  } as unknown as NextRequest;
}

type AuthCookieOptions = {
  cookies: {
    getAll: () => unknown;
    setAll: (
      cookiesToSet: {
        name: string;
        value: string;
        options: Record<string, unknown>;
      }[]
    ) => void;
  };
};

let authCookieOptions: AuthCookieOptions;

describe('global proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rateLimit.mockReturnValue(undefined);
    mocks.cors.mockImplementation((_request, response) => response);
    mocks.getClaims.mockResolvedValue({ data: { claims: { sub: 'user-1' } }, error: null });
    mocks.createServerClient.mockImplementation((_url, _key, options) => {
      authCookieOptions = options as AuthCookieOptions;
      return { auth: { getClaims: mocks.getClaims } };
    });
  });

  it('returns the rate limit response when the client is throttled', async () => {
    const throttled = { status: 429 } as unknown as NextResponse;
    mocks.rateLimit.mockReturnValue(throttled);

    const response = await proxy(requestWith('/api/projects'));

    expect(response).toBe(throttled);
    expect(mocks.cors).not.toHaveBeenCalled();
  });

  it('applies CORS to public API routes', async () => {
    const response = await proxy(requestWith('/api/skills'));

    expect(mocks.cors).toHaveBeenCalled();
    expect(response).toBeDefined();
  });

  it('answers preflight requests with 204', async () => {
    const preflight = { status: 204 } as unknown as NextResponse;
    mocks.cors.mockReturnValue(preflight);

    const response = await proxy(requestWith('/api/projects', 'OPTIONS'));

    expect(response).toBe(preflight);
    expect(mocks.cors).toHaveBeenCalled();
    expect(mocks.getClaims).not.toHaveBeenCalled();
  });

  it('refreshes and verifies the Supabase session for normal requests', async () => {
    await proxy(requestWith('/api/projects/1'));

    expect(mocks.createServerClient).toHaveBeenCalled();
    expect(mocks.getClaims).toHaveBeenCalled();
  });

  it('reads incoming cookies and writes refreshed ones onto the response', async () => {
    const request = requestWith('/api/projects/1');
    const responses: NextResponse[] = [];
    mocks.cors.mockImplementation((_request, response) => {
      responses.push(response);
      return response;
    });
    mocks.getClaims.mockImplementation(async () => {
      authCookieOptions.cookies.setAll([
        { name: 'sb-access-token', value: 'new-token', options: { path: '/' } },
      ]);
      return { data: { claims: { sub: 'user-1' } }, error: null };
    });

    await proxy(request);

    expect(authCookieOptions.cookies.getAll()).toEqual([]);
    expect(request.cookies.set).toHaveBeenCalledWith('sb-access-token', 'new-token');
    expect(responses.at(-1)?.cookies.get('sb-access-token')?.value).toBe('new-token');
  });

  it('only matches API routes', () => {
    expect(config.matcher).toEqual(['/api/:path*']);
  });
});
