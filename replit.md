# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── management-practices-pro/  # Management Practices Pro MCQ website
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Artifacts

### `artifacts/management-practices-pro` — Management Practices Pro MCQ Website

A premium educational MCQ website for management studies. **Frontend-only** React + Vite app with all data stored in localStorage.

**Features:**
- Login/Signup system using localStorage (mpp_users, mpp_session keys)
- Dark/Light mode toggle
- 8 topic areas with 107 total MCQs from the document
- Practice mode: one question at a time with Check Answer, progress bar, score counter
- Quiz mode: topic selection, timer, full results page, retry, review answers
- Student Dashboard with stats and recharts performance chart
- Mobile-responsive with hamburger menu
- Animated UI with framer-motion and glassmorphism design

**Topics covered:**
- Quality Circle (20 MCQs)
- Kaizen (10 MCQs)
- Six Sigma (10 MCQs)
- TQM (10 MCQs)
- 5S (11 MCQs)
- Kanban Card System (17 MCQs)
- TPM (13 MCQs)
- Lean Manufacturing (6 MCQs)

**Key files:**
- `src/lib/data.ts` — All MCQ data organized by topic
- `src/hooks/use-auth.ts` — localStorage-based auth hook
- `src/hooks/use-quiz-store.ts` — Quiz results persistence hook
- `src/hooks/use-theme.ts` — Dark/light mode hook
- `src/components/layout.tsx` — Navbar + footer layout
- `src/pages/` — All page components

**localStorage keys:**
- `mpp_users` — Registered user accounts
- `mpp_session` — Current user session
- `mpp_quiz_results` — Saved quiz attempts
- `mpp_theme` — Theme preference
- `mpp_remember` — Remembered email

**Packages:** framer-motion, lucide-react, recharts, canvas-confetti

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers
