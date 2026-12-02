// Next.js 16 renamed the middleware file convention to `proxy`.
// The implementation lives in ./middleware/middleware.ts where it can be unit tested.
export { middleware as proxy } from './middleware/middleware';

export const config = {
  matcher: ['/api/:path*'],
};
