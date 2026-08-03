# AGENTS.md

Guidance for AI agents (and humans) working in this repo.

## What this is
A pixel-faithful **Next.js 15 (App Router, React 19, TS strict, pnpm, Node 22)**
rewrite of the legacy radioter.io web-radio UI. It is **UI-only**: all data is
proxied from the **live legacy backend** (`LEGACY_BASE_URL`, default
`https://radioter.io`) via Server Actions and mirror proxy routes. In
production the clone serves `radioter.io/` and Traefik fans `/api`, `/content`,
`/flow`, `/radio-manager/api`, `/r/` out to the real backends.

## Commands
```bash
pnpm dev         # local dev (localhost:3000)
pnpm build       # production build (output: standalone)
pnpm typecheck   # tsc --noEmit  — run before committing
pnpm lint
```
Do **not** run `pnpm build` while `next dev` is running — it corrupts `.next`.

## Non-negotiable conventions
- **Parse, don't cast.** Every upstream response is validated with a Zod schema
  (`src/lib/schemas`). `legacyFetch` (`src/lib/api`) is server-only, never
  throws, and returns a typed result. When a fresh/empty entity can return
  `null`, the schema must allow it (see the `hashtags_array` fix).
- **The whole app is `force-dynamic`** (session-dependent). Don't add code that
  makes the build hit the network.
- **Legacy CSS is vendored verbatim** under `/public` at identical URLs; a few
  selectors are patched (custom elements → classes). Match legacy DOM exactly —
  including things like the `active-tab` attribute and inter-element whitespace
  (`{" "}` between an icon and its label).
- **Writes** go through Server Actions; client reads go through the **mirror
  proxies** whose paths are gated by a central allowlist
  (`src/lib/api/proxy/allowlist.ts`). No open proxy.
- **Secrets never land in the repo.** `.env` is gitignored (`LEGACY_BASE_URL`,
  test creds, `DATABASE_URL`); the app reads only `LEGACY_BASE_URL` at runtime.

## Where things live
- `src/lib/api` — `legacyFetch`, proxy handler + allowlist, cookies/env.
- `src/lib/schemas` — Zod schemas (the source of truth for shapes).
- `src/lib/player` — the ported MobX + MediaSource/ICY radio player.
- `src/components` — `shell/`, `catalog/`, `channel/`, `profile/`, `forms/`, `ui/`.
- `CLONE.md` — strategy/architecture. `API.md` — verified API reference.
  `docs/QA_VIEW_ONLY.md` / `docs/QA_MUTATIONS.md` — test guides.
  `docs/LEGAL.md` — legal posture + decision log (drafts: ToS, copyright policy).

## Legal gates (do not "fix" these)
- The **Popular page is deliberately dark** — a legal gate, not a bug. Unlock
  conditions and the `can_be_shared` enforcement rule live in `docs/LEGAL.md`.
- Nothing the service publicly lists or promotes may include content without
  the `can_be_shared` flag.

## Testing on the live account
Mutation testing runs against the **production** backend. Only ever create
`ZZZ-QA-DELETE-ME` sandbox stations + freshly-uploaded tracks; **never** modify
the existing stations or library. Snapshot before, clean up after. See
`docs/QA_MUTATIONS.md`.

## Deploy
`Dockerfile` → standalone image → GHCR CI (`.github/workflows/docker-publish.yml`,
`ghcr.io/radioterio/myownradio-clone-ui`) → k8s via **Argo CD** (the `servers`
repo, `k8s/casa/apps/myownradio`). Argo auto-syncs, so a push to that repo is a
live change.

## The team
Work **on behalf of the team member who owns the task**, in their voice, and run
a short cross-perspective "meeting" for decisions. Roster + ownership: see
**[TEAM.md](TEAM.md)**.
