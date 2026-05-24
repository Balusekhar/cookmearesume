<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

DO NOT HARDCODE COLORS AND FONTS.

## Stack pinning (matters because training data is stale)

- **Next.js 16.2.6 with Turbopack** (App Router) — `AGENTS.md` warns that this version has breaking changes vs. older Next.js conventions. Consult `node_modules/next/dist/docs/` for current API behavior before relying on memory.
- **React 19.2.4**, **Tailwind CSS v4**, **TypeScript strict**.
- **lucide-react `^1.14.0`** — not the `0.3xx` series most snippets reference. The package re-exports the same icon names but verify against `node_modules/lucide-react/dist/lucide-react.d.ts` if an import looks wrong.

## Commands

```bash
npx next dev               # dev server (Turbopack); defaults to :3000
npx next build             # production build (runs typecheck too)
npx next start             # serve the production build
npx tsc --noEmit           # standalone typecheck
npx next lint              # ESLint (eslint-config-next core-web-vitals + ts)
```

There is no test runner configured.

## Architecture

### Auth lives in a separate service, not this Next app

- [src/lib/auth-client.ts](src/lib/auth-client.ts) creates a `better-auth/react` client pointed at **`http://localhost:8787`** — a separate Cloudflare Worker (run via `wrangler`) that hosts the better-auth backend. This Next app contains **no** `/api/auth/*` route handler.
- Sign-in flows (`authClient.signIn.social({ provider: "google", ... })`) silently no-op if that worker isn't running or CORS isn't configured for `http://localhost:3000`. better-auth returns `{ data, error }` rather than throwing, so always inspect `result.error` when debugging.
- `NEXT_PUBLIC_BASE_URL` (set in `.env.local`) is used as the OAuth `callbackURL` — it's the Next app URL, not the worker URL.

### Design tokens live in `globals.css`, not a Tailwind config

Tailwind v4 is configured **inline in CSS** via `@theme` blocks in [src/app/globals.css](src/app/globals.css):

- The `@theme` block at the top defines the **brand palette** as `--color-*` variables (`--color-primary`, `--color-primary-dark`, `--color-accent-red/yellow/green`, `--color-stone-dark`, `--color-ink`, etc.) which Tailwind auto-exposes as utilities like `bg-primary-dark`, `text-muted`, `border-accent-yellow`.
- Layout tokens also live there: `--navbar-height` (used as `h-(--navbar-height)` / `pt-(--navbar-height)`).
- A second `@theme inline` block (the Shadcn block) maps semantic vars (`--card`, `--popover`, `--sidebar-*`, `--radius-*`) onto `:root` / `.dark` overrides further down.
- **Do not hardcode hex values in components.** Add a new `--color-*` to the `@theme` block and use the generated utility.
- VSCode CSS lint will flag `@theme`, `@plugin`, `@custom-variant`, `@apply` as "Unknown at-rule" — these warnings are spurious; the Tailwind v4 PostCSS plugin handles them at build time.

### File layout

- [src/app/](src/app/) — App Router. `layout.tsx` loads Geist/Geist Mono via `next/font/google` and applies `font-geist-sans`/`font-geist-mono` CSS vars. `page.tsx` is the landing route.
- [src/components/ui/](src/components/ui/) — presentational primitives (`button.tsx`, `header.tsx`, `heroSection.tsx`, `menu-toggle-icon.tsx`, `use-scroll.ts`). The `header.tsx` is `fixed top-0`, so any page-level `<main>` needs `pt-(--navbar-height)`.
- [src/components/](src/components/) — composed/feature components (e.g. `getStartedButton.tsx` which wraps the auth flow).
- [src/lib/](src/lib/) — `auth-client.ts` (better-auth) and `utils.ts` (exports the standard `cn` = `twMerge(clsx(...))` helper).
- Path alias: `@/*` → `./src/*`.

### Header / hero conventions

- The header is `position: fixed` with `bg-white` and a one-px bottom border. The CTA button uses the "SoloTerm" inset-shadow style: `border border-primary-dark bg-primary text-white shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)]`. Mobile menu is rendered via `createPortal` into `document.body` when `open` is true (so it sits above the fixed header).
- The hero uses `bg-primary-dark` (#193CB8) with a CSS grid-line overlay (`linear-gradient` to right + bottom, `rgba(255,255,255,0.18)` lines, `bg-[size:6rem_4rem]`) plus a top-centered radial glow and a bottom-fade gradient layered above it.

