# OWASP ZAP Security Audit — Issue #32

**Date:** 2026-12-02
**Scope:** Next.js 16 + Supabase platform (`WaffleAtomico/sinergy-lab-racoode`)
**Scan target:** `http://localhost:3000` (production build, mock `DATABASE_URL`/`PUBLISHABLE_KEY`)
**Tooling:** OWASP ZAP 2.17.1 baseline scan (`ghcr.io/zaproxy/zaproxy:stable`) + `zaproxy/action-baseline@v0.15.0`

Artifacts for the final run are committed in [`docs/security/artifacts/issue-32/`](./artifacts/issue-32/):

- `report_json.json` — machine-readable report (used by the PR status comment)
- `report_md.md` — Markdown report
- `report_html.html` — HTML report

## 1. Summary of scan execution

The scan is fully automated in [`.github/workflows/owasp-zap.yml`](../../.github/workflows/owasp-zap.yml):

1. `npm ci` → `npm run build` → `npm run start` on `http://localhost:3000`.
2. `npx wait-on http://localhost:3000` blocks until the server answers.
3. `zaproxy/action-baseline@v0.15.0` runs the baseline scan (spider + passive rules) with
   [`.zap/rules.tsv`](../../.zap/rules.tsv) and `--network=host` (the action's default), so the
   container reaches the runner's `localhost`.
4. `report_html.html`, `report_md.md`, `report_json.json` and `next-start.log` are uploaded as the
   `owasp-zap-reports` artifact.
5. A sticky PR comment (`<!-- owasp-zap-status-comment -->`) is created when the job starts and
   updated when it finishes with alert counts per risk level, the run link and the artifact link.
6. The job fails when any **High or Medium** alert survives the ignore rules. The JSON report still
   lists ignored rules, so the status script filters them using `.zap/rules.tsv` as the single source
   of truth.

Secrets are unavailable on forked pull requests, so the workflow falls back to mock values for
`DATABASE_URL` / `PUBLISHABLE_KEY`. The build does not call Supabase at build time, so the scan is
representative of the production headers.

Manual reproduction:

```bash
npm ci
DATABASE_URL=https://test.supabase.co PUBLISHABLE_KEY=test-anon-key npm run build
DATABASE_URL=https://test.supabase.co PUBLISHABLE_KEY=test-anon-key npm run start &
npx wait-on http://localhost:3000
docker run --rm -v "$PWD:/zap/wrk/:rw" --network=host -t ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t http://localhost:3000 -c .zap/rules.tsv \
  -J report_json.json -w report_md.md -r report_html.html
```

## 2. Detected vulnerabilities and misconfigurations

### 2.1 Automated scan result (final run)

| Risk level | Alerts | Status |
| --- | --- | --- |
| High | 0 | — |
| Medium | 0 | — |
| Low | 0 | — |
| Informational | 0 | — |
| Ignored (accepted risk) | 2 rules | 10055, 10049 |

First automated run (after the initial header pass, before the rest of the remediation) reported:

| Alert | Risk | Outcome |
| --- | --- | --- |
| CSP: `script-src unsafe-inline` [10055] | Medium | Accepted risk, ignored in `.zap/rules.tsv` |
| CSP: `style-src unsafe-inline` [10055] | Medium | Accepted risk, ignored in `.zap/rules.tsv` |
| Cross-Origin-Embedder-Policy missing [90004] | Low | Fixed (`credentialless`) |
| Cross-Origin-Resource-Policy missing [90004] | Low | Fixed (`same-origin`) |
| Non-Storable Content [10049] | Informational | Accepted risk, ignored (per-user pages, 404s) |

Every other baseline rule (65 checks, including CSP presence, HSTS, anti-clickjacking,
`X-Content-Type-Options`, Permissions Policy, cookie attributes, source-code disclosure, mixed
content and error disclosure) reported **PASS**.

### 2.2 Findings from manual code review

Dynamic scanning cannot see configuration that never executed, so the audit also reviewed the
Next.js/Supabase wiring:

- The CORS/rate-limit/auth module lived at `src/middleware/middleware.ts`, which is **not** a Next.js
  convention path. None of it ever ran: CORS, rate limiting and authentication were dead code.
  (`src/middleware.ts` or, since Next.js 16, `src/proxy.ts` is the convention.)
- The auth check only verified that an `Authorization` header *existed*, not that the JWT was valid.
- The CORS allowlist was hardcoded and preflight (`OPTIONS`) responses were returned without CORS
  headers, so browsers rejected the preflight.
- `next.config.ts` `env` inlines `DATABASE_URL` and `PUBLISHABLE_KEY` into the client bundle
  (verified: both values appear in `.next/static/chunks/*.js`). The values are public by design
  (Supabase project URL + anon/publishable key), but the `DATABASE_URL` name is misleading because
  a real Postgres DSN placed there would leak to every browser.
- Session tokens are held in `localStorage` by `@supabase/supabase-js` (`AuthContext`), not in
  `HttpOnly` cookies. The app itself sets no cookies, so `HttpOnly`/`Secure`/`SameSite` cannot be
  applied to a server session that does not exist.
- **Row Level Security is not protecting the Supabase project.** Using the public
  `PUBLISHABLE_KEY` (anon role) against the REST API, `SELECT` returned rows from `profiles`,
  `projects`, `notifications` and `applications`, and a non-matching `DELETE` on `notifications`
  returned `204` (permission granted). The anon role can read and delete rows, so RLS is disabled or
  has permissive policies. The repository's `BD_scripts/create_tables.sql` defines no
  `ENABLE ROW LEVEL SECURITY` or `CREATE POLICY` statements at all.

## 3. Remediations applied

| File | Change |
| --- | --- |
| `next.config.ts` | `poweredByHeader: false`; `headers()` sets `Content-Security-Policy` (self + Supabase `https`/`wss` + allowlisted Google Fonts), `Strict-Transport-Security` (production only), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Cross-Origin-Embedder-Policy: credentialless`. HSTS and `upgrade-insecure-requests` are omitted in development so localhost keeps working. |
| `src/proxy.ts` | New Next.js 16 `proxy` entry point, wired to the existing middleware and `matcher: ['/api/:path*']`. This is what makes CORS, rate limiting and auth actually run. |
| `src/middleware/cors.ts` | Allowlist from `ALLOWED_ORIGINS` env (comma-separated) with localhost defaults; no wildcard/reflected fallback; `Vary: Origin`; CORS headers also on `OPTIONS` 204 preflight responses. |
| `src/middleware/middleware.ts` | Mutating `/api/projects` requests (`POST`/`PUT`/`PATCH`/`DELETE`) now require a JWT validated with `supabase.auth.getUser(token)`; reads stay public for the landing page. |
| `.zap/rules.tsv` | Documents and ignores the two accepted-risk rules (10055, 10049). |
| `.github/workflows/owasp-zap.yml` | Builds, starts, scans, uploads reports, enforces High/Medium threshold, posts sticky PR comment. |
| `.github/scripts/zap-status.cjs` | Sticky comment renderer + JSON report parser (filters ignored rules). |
| `tests/middleware/*.test.ts`, `tests/scripts/zap-status.test.ts` | Coverage for the new CORS, auth and report-parsing behaviour. |

## 4. Defect log

| ID | Description | Severity | Status | Verification evidence |
| --- | --- | --- | --- | --- |
| SEC-32-01 | Missing HTTP security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy). | High | **Fixed** | `curl -I http://localhost:3000` shows every header; ZAP rules 10038 / 10063 / 10020 / 10035 PASS. |
| SEC-32-02 | Security middleware (CORS, rate limit, auth) never executed because the file was not at a Next.js convention path. | High | **Fixed** | `src/proxy.ts`; build log shows `ƒ Proxy (Middleware)`; `POST /api/projects` → 401, `GET /api/projects` → route handler. |
| SEC-32-03 | Auth accepted any non-empty `Authorization` header instead of validating the JWT. | High | **Fixed** | `supabase.auth.getUser(token)` in middleware; forged token → 401; unit tests in `tests/middleware/middleware.test.ts`. |
| SEC-32-04 | RLS not enforced: anon key can read `profiles`, `notifications`, `applications` and can `DELETE` from `notifications`. | **Critical** | **Open — accepted risk (requires Supabase dashboard access)** | Anon `SELECT` returned rows; non-matching `DELETE` returned `204`. No RLS statements exist in `BD_scripts/create_tables.sql`. Remediation SQL in §5. |
| SEC-32-05 | CSP allows `'unsafe-inline'` for `script-src` and `style-src`. | Medium | **Accepted risk** | Required by Next.js inline hydration/bootstrap scripts and inline styles. Ignored as rule 10055. Upgrade path: nonce-based CSP via `proxy.ts` + dynamic rendering. |
| SEC-32-06 | `DATABASE_URL` / `PUBLISHABLE_KEY` inlined into the client bundle through `next.config.ts` `env`. | Medium | **Accepted risk** | Values are the public Supabase URL and publishable key (verified in `.next/static/chunks/*.js`). No service-role key exists in the repo or bundle. Rename to `NEXT_PUBLIC_SUPABASE_*` before storing any real DSN. |
| SEC-32-07 | Supabase session stored in `localStorage`, no `HttpOnly`/`Secure`/`SameSite` cookie. | Medium | **Accepted risk** | `@supabase/supabase-js` default storage, consumed by `src/context/AuthContext.tsx`. No cookies are set by the app. XSS impact bounded by the new CSP; revisit if SSR auth is adopted. |
| SEC-32-08 | Mutating endpoints outside `/api/projects` (applications, careers, skills, …) have no authentication check. | High | **Open — accepted risk (follow-up)** | Not wired to the client token yet; relying on RLS, which SEC-32-04 shows is currently ineffective. Must be fixed before production hardening. |
| SEC-32-09 | CORS allowlist hardcoded; preflight `OPTIONS` responses carried no CORS headers. | Medium | **Fixed** | `ALLOWED_ORIGINS` env + `Vary: Origin`; preflight returns 204 with headers; unknown origin receives no `Access-Control-Allow-Origin`. |
| SEC-32-10 | Missing `Cross-Origin-Embedder-Policy` / `Cross-Origin-Resource-Policy`. | Low | **Fixed** | ZAP 90004 PASS after adding `credentialless` / `same-origin`. |
| SEC-32-11 | Third-party Google Fonts stylesheet loaded by `globals.css`. | Low | **Accepted risk** | CSP only allowlists `fonts.googleapis.com` / `fonts.gstatic.com`; `next/font` self-hosts Jost/Lalezar. Self-host Inter to drop the dependency (would also allow `COEP: require-corp`). |
| SEC-32-12 | Rate limiter is in-memory: per-instance, resets on deploy, unbounded map. | Low | **Accepted risk** | `src/utils/rate-limiter.ts`; adequate for a single instance, move to Redis/Upstash for serverless. |
| SEC-32-13 | `robots.txt` / `sitemap.xml` missing; 404 responses flagged as non-storable. | Informational | **Accepted risk** | ZAP 10049 ignored; no security impact. |

## 5. Remediation plan for the open RLS defect (SEC-32-04)

Run in the Supabase SQL editor (or a migration) after reviewing the access model. Start by auditing:

```sql
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;
```

Then, for every table:

```sql
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

alter table public.projects enable row level security;
create policy "projects_read_all" on public.projects for select using (true);
create policy "projects_write_authenticated" on public.projects
  for all using (auth.role() = 'authenticated');

-- Repeat for notifications, applications, vacancies, skills, topics, etc.
-- Deny-by-default: no policy means no access.
```

Re-run the anon-role probe from §2.2 afterwards: `SELECT` on `notifications`/`applications` should
return zero rows and the non-matching `DELETE` should return `401`/`403`.

## 6. Residual risk

- `'unsafe-inline'` in CSP weakens XSS mitigation until nonce-based CSP is adopted.
- RLS exposure (SEC-32-04) is the highest-severity issue and is **not remediated by this PR**; it
  needs Supabase project access.
- Unauthenticated endpoints (SEC-32-08) depend on the RLS fix above.
- The baseline scan is unauthenticated and passive-only. Authenticated areas and active attacks
  require an API scan with credentials (`zaproxy/action-api-scan`).
