# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> Stack versions, the "this is NOT the Next.js you know" warning, and the no-hardcoded-colors/fonts rule live in [AGENTS.md](AGENTS.md) — read it first. The notes below assume those are in effect.

## Commands

```bash
npm run dev                # next dev (Turbopack); defaults to :3000
npm run build              # next build (runs typecheck)
npm run start              # serve the production build
npm run lint               # eslint (eslint-config-next core-web-vitals + ts)
npx tsc --noEmit           # standalone typecheck
```

There is no test runner configured.

`next.config.ts` enables `logging.fetches.fullUrl` — server logs include full outbound fetch URLs, useful when debugging the worker round-trip.

## Architecture

### Two-server setup: Next app + better-auth worker

This Next app does **not** host its own auth or business API. It talks to a separate Cloudflare Worker (run via `wrangler` in a sibling repo) at `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8787`):

- [src/lib/auth-client.ts](src/lib/auth-client.ts) — `better-auth/react` client pointed at the worker. There is **no** `/api/auth/*` route handler in this app.
- [src/lib/api-client.ts](src/lib/api-client.ts) — axios instance pointed at the same worker with `withCredentials: true`. The worker must send `Access-Control-Allow-Credentials: true` and an explicit origin (not `*`) or every request silently 0-bodies.
- `NEXT_PUBLIC_BASE_URL` (the Next app URL, with trailing slash in `.env.local`) is the OAuth `callbackURL` passed to `authClient.signIn.social({ ... })`.
- better-auth returns `{ data, error }` — it does **not** throw on failure. Always inspect `result.error` when sign-in/sign-out appears to silently no-op.

### Data layer: TanStack Query, not direct `api` calls in components

Components should call hooks from [src/lib/queries/](src/lib/queries/), never `api.get(...)` directly. Conventions:

- One file per domain: `resumes.ts`, `cover-letter.ts`, `interview.ts`, `ats.ts`.
- All query keys live in [src/lib/queries/keys.ts](src/lib/queries/keys.ts) as `{all, lists(), detail(id)}` objects — reuse these for `invalidateQueries`, `setQueryData`, `removeQueries`.
- Mutations invalidate the matching list **and** detail keys on success. New mutations must follow the same pattern or stale UI will linger.
- [src/lib/query-client.ts](src/lib/query-client.ts) sets `staleTime: 60s`, `refetchOnWindowFocus: false`, `retry: 1` — don't override per-query unless you have a real reason.
- `QueryClientProvider` is wired in [src/app/providers.tsx](src/app/providers.tsx) and mounted from [src/app/layout.tsx](src/app/layout.tsx) alongside the Sonner `<Toaster />`.

### Resume payloads are normalized through an ingest step

The worker returns loosely-shaped JSON. Anything resume-shaped goes through `ingestParsedResume()` in [src/lib/resume-ingest.ts](src/lib/resume-ingest.ts) before reaching components — `useResumeQuery` already does this in its `select`. If you add a new code path that consumes a resume, run it through `ingestParsedResume()` too; downstream code assumes the `ResumeSchema` shape from [src/types/resume.ts](src/types/resume.ts).

PDF text extraction is client-side: [src/lib/parse-pdf.ts](src/lib/parse-pdf.ts) dynamically imports `pdfjs-dist` and sets `GlobalWorkerOptions.workerSrc` from the package URL. Keep the dynamic import — eagerly importing `pdfjs-dist` breaks SSR.

### Route layout: the `(workspace)` group is the authed app

[src/app/](src/app/) splits into:

- Public/landing: `page.tsx`, `not-found.tsx`, `/resume/tailor`, `/resume/[id]/edit` — no auth, no sidebar.
- Authed app: everything under [src/app/(workspace)/](src/app/(workspace)/) — `home`, `dashboard`, `cover-letter`, `interview`, `keyword-scanner`. Its `layout.tsx` wraps children in `<AuthGuard>` + `<Sidebar>`, so new authed pages just need to live inside the group.

[src/components/auth-guard.tsx](src/components/auth-guard.tsx) uses `authClient.useSession()` and `router.replace("/")` on unauth — it shows a spinner while pending and renders `null` while redirecting, so don't expect children to mount until a session resolves.

[src/components/ui/sidebar.tsx](src/components/ui/sidebar.tsx) is `sticky top-0`, collapsible, and **hides itself** on `/cover-letter/[id]/edit` via a regex on `pathname`. If you add another route that needs full-bleed canvas, extend that check rather than adding ad-hoc layout overrides.

### Design tokens live in `globals.css`, not a Tailwind config

Tailwind v4 is configured **inline in CSS** in [src/app/globals.css](src/app/globals.css):

- The top `@theme` block defines the brand palette (`--color-primary` `#155DFC`, `--color-primary-dark` `#193CB8`, `--color-primary-hover`, `--color-accent-red/yellow/green/gold`, `--color-stone-dark`, `--color-ink`, `--color-foreground`, `--color-muted`, `--color-background`, `--color-surface`) which Tailwind auto-exposes as utilities like `bg-primary`, `text-muted`, `border-accent-yellow`.
- Layout tokens also live here: `--navbar-height` → `h-(--navbar-height)` / `pt-(--navbar-height)`.
- A second `@theme inline` block (Shadcn) maps semantic vars (`--card`, `--popover`, `--sidebar-*`, `--radius-*`) onto `:root` / `.dark` overrides further down.
- **Do not hardcode hex values in components.** Add a `--color-*` to `@theme` and use the generated utility.
- VSCode CSS lint flags `@theme`, `@plugin`, `@custom-variant`, `@apply` as "Unknown at-rule" — spurious; PostCSS handles them.

### Fonts

[src/app/layout.tsx](src/app/layout.tsx) loads three fonts via `next/font/google` and exposes them as CSS vars: Geist → `--font-geist-sans`, Geist Mono → `--font-geist-mono`, EB Garamond → `--font-resume-serif`. The serif is reserved for resume/cover-letter preview surfaces. Never import a fourth font without adding it here.

### Component layout

- [src/components/ui/](src/components/ui/) — Shadcn-style primitives (`button`, `header`, `heroSection`, `sidebar`, `skeleton`, `confirm-dialog`, `card-menu`, `menu-toggle-icon`, `use-scroll`).
- [src/components/](src/components/) — feature folders: `dashboard/`, `resume-edit/`, `cover-letter-edit/`, `interview/`, `ats/`. Anything cross-cutting (e.g. `auth-guard.tsx`, `getStartedButton.tsx`) sits at this level.
- [src/components/kibo-ui/](src/components/kibo-ui/) — components installed from the `@kibo-ui` registry (see [components.json](components.json)). Use `npx shadcn add @kibo-ui/<name>` to add more; treat them like Shadcn primitives.
- [src/types/](src/types/) — shared domain types (`resume`, `cover-letter`, `interview`, `ats`). Query hooks import from here; do not re-declare these shapes inline.
- Path alias: `@/*` → `./src/*`.

### Header / hero conventions

- The landing `<Header>` ([src/components/ui/header.tsx](src/components/ui/header.tsx)) is `fixed top-0` with `bg-white` and a 1px bottom border. Any page-level `<main>` that uses it needs `pt-(--navbar-height)`. The CTA button uses the "SoloTerm" inset-shadow style: `border border-primary-dark bg-primary text-white shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)]`. The mobile menu portals into `document.body` so it sits above the fixed header.
- The hero ([src/components/ui/heroSection.tsx](src/components/ui/heroSection.tsx)) uses `bg-primary-dark` with a CSS grid-line overlay (`linear-gradient` to right + bottom, `rgba(255,255,255,0.18)` lines, `bg-[size:6rem_4rem]`) plus a top-centered radial glow and a bottom-fade gradient layered above.
