This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Authentication

Auth is handled by Supabase Auth (email + password). The app only verifies sessions; it does not store passwords.

1. Copy `.template.env` to `.env` and fill both the server and `NEXT_PUBLIC_*` Supabase values.
2. Run `BD_scripts/auth_iteso_email_domain.sql` in the Supabase SQL editor and enable it in **Authentication → Hooks → Before user created**. Only `@iteso.mx` accounts can sign up.
3. Sign up / sign in from the client:

```ts
import { createClient } from '@/src/lib/supabase/client';

const supabase = createClient();
await supabase.auth.signUp({ email, password });
await supabase.auth.signInWithPassword({ email, password });
```

The session is stored in cookies by `@supabase/ssr`. `src/proxy.ts` refreshes it on every `/api/*` request, and protected route handlers verify the JWT with `supabase.auth.getClaims()` before trusting it.

`GET /api/auth/me` returns the authenticated user and their profile. Roles live in `profiles.role` (`student` or `admin`); promote an admin directly in the database.

## API documentation

The HTTP API is documented with OpenAPI 3.0, split per resource under `src/docs/openapi/`:

- `GET /docs` — human-readable reference.
- `GET /openapi.json` — the spec, importable into Swagger UI or Postman.

`tests/openapi.test.ts` fails when a route handler and the spec drift apart.

## Getting Started


First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
