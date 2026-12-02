import { describe, it, expect } from 'vitest';
import type { NextRequest } from 'next/server';
import { cors } from '../../src/middleware/cors';

function requestWith(headers: Record<string, string>, method = 'GET'): NextRequest {
  return {
    headers: new Headers(headers),
    method,
  } as unknown as NextRequest;
}

describe('cors middleware', () => {
  it('allows a whitelisted origin and sets the CORS headers', () => {
    const response = cors(requestWith({ origin: 'http://localhost:5173' }));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5173');
    expect(response.headers.get('Access-Control-Allow-Methods')).toBe(
      'GET, POST, PATCH, PUT, DELETE, OPTIONS'
    );
    expect(response.headers.get('Access-Control-Allow-Headers')).toBe(
      'Content-Type, Authorization, X-Requested-With'
    );
    expect(response.headers.get('Access-Control-Max-Age')).toBe('86400');
  });

  it('does not set CORS headers when the request has no origin', () => {
    const response = cors(requestWith({}));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(response.headers.get('Vary')).toBe('Origin');
  });

  it('does not set CORS headers for a non-whitelisted origin', () => {
    const response = cors(requestWith({ origin: 'https://evil.example.com' }));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(response.headers.get('Access-Control-Allow-Methods')).toBeNull();
  });

  it('answers preflight requests with 204', async () => {
    const response = cors(requestWith({ origin: 'http://localhost:3000' }, 'OPTIONS'));

    expect(response.status).toBe(204);
    await expect(response.text()).resolves.toBe('');
  });
});
