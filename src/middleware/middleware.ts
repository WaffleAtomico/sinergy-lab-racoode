import { NextRequest, NextResponse } from 'next/server';
import { cors } from './cors';
import { rateLimit } from '../utils/rate-limiter';
import { db } from '../lib/supabase';

function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
}

export async function middleware(request: NextRequest) {
  // Rate limiting
  const rateLimitResponse = rateLimit(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Apply CORS
  const response = cors(request);

  // Auth Check: mutating project endpoints require a valid Supabase access token.
  // Reads stay public, matching the public project listing on the landing page.
  const isProtectedWrite =
    request.nextUrl.pathname.startsWith('/api/projects') &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);

  if (isProtectedWrite) {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) {
      return unauthorized();
    }

    const { data, error } = await db.auth.getUser(token);
    if (error || !data.user) {
      return unauthorized();
    }
  }

  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};
