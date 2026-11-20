# Synergy Lab

A modern web application built with Next.js, TypeScript, and Supabase.

## Technologies Used
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Database & ORM**: Supabase, Drizzle ORM, PostgreSQL
- **Styling**: Tailwind CSS v4
- **Testing**: Vitest

## File Architecture
The project follows a layered architecture to ensure scalability and maintainability:
- `src/app`: Next.js application routing and pages.
- `src/app/api`: API endpoints and route handlers.
- `src/dtos`: Data Transfer Objects for structured API communication.
- `src/models`: Domain-specific data models.
- `src/repositories`: Data access layer for database interaction.
- `src/services`: Business logic and domain services.
- `src/lib`: Shared infrastructure (Supabase client, helpers).
- `src/middleware`: Authentication and request filtering.
- `src/utils`: Generic helper functions.
- `BD_scripts`: Database migration and initialization scripts.
- `public`: Static assets and media.

## How to Run
To start the development server locally:
```bash
npm run dev
# or
pnpm dev
# or
bun dev
```
The application will be available at `http://localhost:3000`.

To build for production:
```bash
npm run build
```

## Pipeline
The project includes an automated CI/CD pipeline configured via GitHub Actions. The pipeline performs the following actions on push to `main` or for Pull Requests:
- **Dependency Installation**: Ensures consistent environment setup.
- **Linting**: Validates code quality and style.
- **Environment Synchronization**: Pulls project configuration from Vercel.
- **Build & Deploy**: Automatically generates production artifacts and deploys them to the Vercel platform.
