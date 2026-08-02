# radioterio (myownradio) Clone

We are reimplementing the radioterio (myownradio) service by rewriting it in Next.js with a 100% identical UI.

The CSS must be cloned faithfully — including legacy quirks, style collisions, overrides, and font mismatches. Pixel-perfect fidelity is the goal, not a cleaned-up reinterpretation.

## Input

- **Legacy app (live):** https://radioter.io/ — the reference implementation. Note: the server returns `501` to HEAD requests, so probe endpoints with GET.
- **Legacy source code:** `~/Projects/myownradio-all/myownradio/services/backend` — Angular.JS frontend + PHP API.
- **API reference:** `API.md` in this repo's root — documents the legacy API, verified against the actual PHP handlers and the live API (endpoints, parameters, auth, response shapes, error quirks). It is a copy of `API.md` from the legacy backend repo; if one is updated, sync the other.
- **Production database:** MySQL 8.0, reachable from this laptop; connection string in `.env` (`DATABASE_URL`). Read-only usage: reference and verification.
- **Files:** `s3://myownradio-storage` (accessible from this laptop via AWS CLI; contains `audio/`, `avatars/`, `cache/`, `covers/`).

All four accesses are verified and working.

## Output

- **Stack:** Next.js app (UI + Server Actions proxied to the API exposed at https://radioter.io/).
- **Scope:** we are cloning the UI only; the API is not being rewritten for now.
- **Legacy architecture:** the Angular.JS UI sends HTTP requests directly to the PHP API.
- **Target architecture:** the UI sends requests to the API via Server Actions. For requests that do not fit Server Actions (e.g. audio streaming, long-lived responses, file uploads), implement HTTP API proxy routes instead.
- **API responses are untrusted:** every Server Action and proxy route validates and decodes legacy API responses with Zod schemas before data reaches the UI — parse, don't cast. Schemas are written from `API.md` (copy in this repo) and verified against real responses. Validate in two layers: first the envelope `{code, message, data}` (remember: errors arrive as HTTP 200 with `code: 0`), then a per-endpoint schema for `data`. A response that fails validation is an error, not something to pass through.

## Cloning Strategy

The clone is driven by observing the real app, not just by reading the legacy source.

1. **Explore via browser.** Walk through the legacy app at https://radioter.io/ in a browser to understand each page: layout, navigation, states (logged in / logged out, empty / populated), interactions, and edge cases. Use the legacy source code and database only to clarify what the browser shows.
2. **Capture reference screenshots.** Before cloning a page or component, take screenshots of the legacy app as the source of truth — including hover/focus/active states and responsive breakpoints where relevant.
3. **Clone, then compare.** Implement the page in Next.js, render it, and take matching screenshots. Compare them side by side against the references and iterate until they match — spacing, typography, colors, and legacy CSS quirks included.
4. **Verify behavior, not just pixels.** Confirm that interactions (forms, players, navigation, error states) behave the same as the legacy app.
5. **User content.** Use credentials defined in `.env` file to log into the legacy app to explore user specific pages.

## Open Architecture Decisions

- **Auth forwarding:** the legacy app uses token auth (`auth_refresh_tokens`). Decide how the user's token/cookie travels from the browser through the Next.js server to the legacy API.
- **Streaming:** radio/audio playback endpoints need dedicated HTTP proxy routes, not Server Actions.
- **Assets and fonts:** decide whether static assets and fonts are served from the legacy site, copied from S3, or vendored into the Next.js app. Font fidelity matters for pixel-perfect output.
