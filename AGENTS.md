# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

Açaí PDV is a Point of Sale and management system for açaí shops. It is a **frontend-only React SPA** (no backend code in this repo). All data persistence is handled by a remote **Supabase** instance (cloud-hosted PostgreSQL + REST API). The Supabase URL and anon key are **hardcoded** in `src/lib/supabaseClient.ts`.

### Running the app

- **Dev server**: `npm run dev` — starts Vite on port **8080** (configured in `vite.config.ts`)
- **Build**: `npm run build`
- **Lint**: `npm run lint`

See `package.json` `scripts` section for the full list.

### Key caveats

- **External network required**: The app needs connectivity to `hzabrzbfglxcysxxbcsu.supabase.co` for all CRUD operations. In sandboxed environments without external network access, the frontend renders correctly but data operations (create/read/update/delete products, categories, sales, cash register shifts) will fail with `ERR_NAME_NOT_RESOLVED`.
- **No automated tests**: The repo has no test framework or test files. Validation is done via lint (`npm run lint`) and build (`npm run build`).
- **Pre-existing lint errors**: ESLint reports 5 errors and 7 warnings in the existing codebase (mostly in auto-generated shadcn/ui components and a `@typescript-eslint/no-explicit-any` in `Dashboard.tsx` / `Relatorios.tsx`). These are pre-existing and not introduced by agent changes.
- **Interface language**: The entire UI is in Brazilian Portuguese.
- **No `.nvmrc`**: Any modern Node.js (18+) works. The lock file is `package-lock.json` (use `npm`).
