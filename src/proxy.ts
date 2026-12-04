import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cors } from './middleware/cors';
import { rateLimit } from './utils/rate-limiter';
import { supabaseKey, supabaseUrl } from './lib/supabase/env';

export async function proxy(request: NextRequest) {
  const rateLimitResponse = rateLimit(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  if (request.method === 'OPTIONS') {
    return cors(request);
  }

  let response = NextResponse.next({ request });

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    // Verifies the JWT signature and refreshes expired sessions.
    await supabase.auth.getClaims();
  }

  return cors(request, response);
}

export const config = {
  matcher: ['/api/:path*'],
};
