import { NextRequest, NextResponse } from 'next/server';
import { cors } from './cors';
import { rateLimit } from '../utils/rate-limiter';

export function middleware(request: NextRequest) {
  // Rate limiting
  const rateLimitResponse = rateLimit(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Apply CORS
  const response = cors(request);

  // Auth Check
  const authHeader = request.headers.get('authorization');
  const isAuthRoute = request.nextUrl.pathname.startsWith('/api/projects');

  if (isAuthRoute && !authHeader) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};
