
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '../src/app/auth/callback/route';

const mocks = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
}));

vi.mock('../src/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: mocks.exchangeCodeForSession,
    },
  }),
}));

describe('GET /auth/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to profile when confirmation succeeds', async () => {
    mocks.exchangeCodeForSession.mockResolvedValueOnce({
      error: null,
    });

    const response = await GET(
      new NextRequest('http://localhost:3000/auth/callback?code=test-code')
    );

    expect(mocks.exchangeCodeForSession).toHaveBeenCalledWith('test-code');
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/perfil'
    );
  });

  it('redirects to login when confirmation fails', async () => {
    mocks.exchangeCodeForSession.mockResolvedValueOnce({
      error: { message: 'Invalid code' },
    });

    const response = await GET(
      new NextRequest('http://localhost:3000/auth/callback?code=invalid-code')
    );

    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/login'
    );
  });

  it('redirects to login when no code is provided', async () => {
    const response = await GET(
      new NextRequest('http://localhost:3000/auth/callback')
    );

    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/login'
    );

    expect(mocks.exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
