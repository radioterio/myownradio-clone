# Legacy App Sitemap & Cloning Notes

Findings from exploring https://radioter.io/ in a browser (logged out + logged in
with the `.env` test account), cross-checked against the legacy source
(`~/Projects/myownradio-all/myownradio/services/backend`). Companion to `API.md`.

## Tech Shape (what we are visually cloning)

- **AngularJS 1.8.3 SPA** (html5 mode, `<base href="/">`), served by the PHP
  backend from one template (`application/tmpl/frontend/index.tmpl`). Route
  definitions: `public/js/mor-modules/main.ang.js`; templates: `public/views/**`.
- **One React island**: the radio player (`src/entries/RadioPlayer` — includes an
  ICY metadata demuxer for live "now playing" from the audio stream itself, and
  player stats). Everything else is Angular.
- **Fixed-width desktop layout**: `<meta name="viewport" content="width=1024, initial-scale=1.0">`.
  The site is NOT responsive — clone this as-is.
- **Fonts:** body `"Open Sans", sans-serif` 14px `#333` (Google Fonts, weights
  300/400/600, latin + cyrillic subsets); headings/titles `"Myriad Pro Thin"`
  (self-hosted legacy font via `css/legacy/fonts.css`) — all-caps thin display
  style used for page/channel/section titles. Icon font: **icomoon**
  (`/icomoon/style.css`).
- **CSS load order matters** (collisions/overrides are part of the look):
  1. Google Fonts (Open Sans)
  2. `/css/styles/compiled/application.css`
  3. `/css/legacy/common.css`
  4. `/css/legacy/fonts.css`
  5. `/css/legacy/blocks.css`
  6. `/icomoon/style.css`
  7. `/css/legacy/loadingbar.css`
  8. `/css/legacy/ngDialog.css` + `/css/legacy/ngDialog-theme-default.css`
  9. `/assets/main.css` (webpack/React part)
- **3rd-party scripts** (decide per-item whether to clone): Google Analytics/gtag,
  Mixpanel, Sentry, Facebook SDK (login), ShareThis (share buttons), `audio5.js`
  (audio playback lib), `/content/getCurrentLocale` (locale bootstrap as script).
- **Modals**: ngDialog (e.g. confirmations); **loading bar** during route/data loads.

## Global Shell (every page)

- **Header** (dark navy `~#2b2f3a`, full width, fixed height):
  - Green logo block left (lamp icon + "RADIOTERIO" caps) → `/`.
  - Search input "Search station by name or genre..." with magnifier button.
    Typing opens a dropdown: first row "Search for **<query>**" → `/search/<query>`,
    then up to 5 channel suggestions with mini covers (`GET channels/suggest?query=`).
    **Quirk:** pressing Enter does NOT submit — you must click a dropdown row
    (or the magnifier).
  - Nav links: "Stations" → `/streams/` (highlighted when in catalog), "Categories"
    → `/categories/`.
  - Right: logged out — pill buttons "Login" `/login`, "Sign Up" `/signup`;
    logged in — "My Profile" `/profile/`, "Logout".
- **Footer** (dark bar, centered links): Home | Browse channels | Report problem
  or ask question (`mailto:support@radioter.io`) | "Radioterio (ex. myownradio.biz)
  © 2014-2023".
- **Bottom player bar** (only while playing; fixed to bottom, dark): small cover
  thumbnail, channel name (caps), "ON AIR: <ARTIST – TITLE>" (accent color),
  stop (■) button at right. Persists across client-side navigation; playback is
  LOST on full page reload (no resume).
- **Toasts**: top-right white card with green logo icon (e.g. "Welcome,
  **<name>**! You're successfully logged in!").
- **Page titles** are set twice: server renders one (e.g. "Your bookmarks on
  Radioterio…"), then Angular overwrites with its own (e.g. "Bookmarked radio
  stations on Radioterio…"). Pattern: `<Page-specific> on Radioterio - Your own
  web radio station`.

## Route Map

### Public — catalog

| Route | Template (public/views) | What it shows | Data |
|---|---|---|---|
| `/` | `home.html` | Hero: full-bleed photo bg (vintage radio), centered thin-font headline "Create your own web radio station or discover dozens of existing.", 2 dark CTA buttons: "Listen to the Radio" → `/streams/`; second is "Log in to the service" (logged out) / "Go to your profile" (logged in) | static |
| `/streams/` | `catalog/by-popularity.html` | Channel grid, tab bar top-right | `channels/popular` |
| `/new/` | `catalog/by-new.html` | Channel grid | `channels/new` |
| `/recent/` | `catalog/by-recent.html` | Channel grid | `channels/recent` |
| `/categories/` | `categories.html` | "Choose category of radio stations" — 4-col photo tiles, black label chips with category name (+ genre hints in parentheses) | `categories` / `getCollection` |
| `/category/:id` | `catalog/by-category.html` | Channel grid for category (title = category name) | `channels/category?category_name=` |
| `/tag/:tag` | `catalog/by-tag.html` | "**N** radio stations found for tag **X**" + grid | `channels/tag?tag=` |
| `/search/:query` | `catalog/by-search.html` | "**N** radio stations found for request **X**" + grid | `channels/search?query=` |
| `/user/:key` | `catalog/by-user.html` | "**Name** has **N** radio station(s)" + grid of that user's channels | `channels/user?key=` |
| `/my/` | `catalog/by-me.html` | Own channels, catalog-style (auth) | `channels/my` |
| `/bookmarks/` | `catalog/by-bookmarks.html` | "You have **N** bookmarked radio stations" + grid (auth) | `channels/bookmarks` |
| `/streams/:key` | `catalog/single-stream.html` | Single channel page (see below) | `streams/getOneWithSimilar`, `schedule/timeLine` |

**Catalog tab bar** (top-right, text links separated by `|`, active = green):
logged out — `New | Recent | Popular`; logged in — `New | Recent | Popular | My
Stations | My Bookmarks`.

**Channel card** (grid is 5 columns at the 1024 layout): square cover image (or
gray podcast-mic placeholder), then a "now playing" line (music-note icon +
truncated `ARTIST - TITLE`), then channel name in thin caps, then a stats row:
listeners icon + count, heart + bookmark count. Heart renders filled when the
channel is bookmarked by the current user (toggles via `PUT/DELETE bookmark`).
Empty state (e.g. Popular with no data): "No streams found for your request. May
be you want to create your own?" with "create" → `/profile/new-stream`.

### Single channel page (`/streams/:key`) — the core page

- **Dark header band**: cover (bordered square, left); big thin-caps channel
  name; owner line (person icon + name, links to `/user/:key`); stats row
  (listeners count, heart/bookmarks count); big circular **play/stop** button;
  **gear icon** top-right.
- **Gear menu = "Audio Format" panel** (dark dropdown): rows `aac+` — 24K / 32K /
  64K / 128K; `mp3` — 128K (default, highlighted) / 256K / 320K; `m3u` — "Open in
  external player" (→ `/content/m3u/<stream_id>.m3u`).
- While playing, the header band shows a "Now playing" label + current track in
  big thin caps (live-updated from ICY metadata by the React player).
- **Timeline strip**: horizontal schedule ruler under the header — track blocks
  (truncated titles, current one highlighted) over a tick ruler with times every
  5 minutes and a red "now" marker (`schedule/timeLine?channel_id=`).
- **Hashtag pills** (green rounded) → `/tag/:tag`.
- **Description**: plain multi-line text.
- **"SIMILAR RADIO STATIONS"** section: rows of small cover + thin-caps name +
  now-playing line + tag pills.
- Playing: `/flow?s=<channel>&f=<format>` (302 → actual streamer URL,
  `/r/v3/listen/<id>` on prod) via `audio5.js` + React player.

### Public — auth forms (white card, centered, lock icon + thin-caps heading)

| Route | What it shows |
|---|---|
| `/login/` | "LOGIN" card: Login / Password labeled fields, "or use social network to login:" + Facebook button, links "Create it!" → `/signup`, "Recover it!" → `/recover`, gray "Enter" submit (bottom-right). `POST user/login`, FB → `user/fbLogin`. On success → `/profile/` + welcome toast |
| `/signup` | "SIGN UP" card: intro text, Email field, Facebook alternative, "Already registered? Login", gray "Send a letter" → `POST user/signUpBegin` → `/static/registrationLetterSent` |
| `/signup/:code` | Registration completion form (login, password, name, …) → `POST user/signUpComplete` → `/static/registrationCompleted`. Field validation via `api/check/*` |
| `/recover` | Email/login form → `POST user/passwordResetBegin` → `/static/resetLetterSent` |
| `/recover/:code` | New password form → `POST user/passwordResetComplete` → `/static/resetPasswordCompleted` |
| `/static/registrationLetterSent`, `/static/registrationCompleted`, `/static/resetLetterSent`, `/static/resetPasswordCompleted` | Static confirmation pages |
| (unknown route) | `views/404.html` |

### Authenticated — profile / dashboard (`/profile/*`)

Layout: **left sidebar + white content card**. Sidebar sections with icons and
green active item: "My Profile" (Edit profile, Change password), "My Tracks"
(All tracks + count, Unused tracks), "My Radio Stations" ("Create new...", then
station list with right-aligned track counts). Data: `GET self` (user + streams
+ client_id).

| Route | Content |
|---|---|
| `/profile/` | "PROFILE OVERVIEW": USER INFORMATION (name, login, country, info), MEDIA INFORMATION (total tracks, stations, tracks duration), ACCOUNT INFORMATION (plan + "Change" link, expiry, time left for tracks). Gray label/value rows |
| `/profile/edit` | "EDIT PROFILE": avatar + "Change" button; Your name; Country select; Permalink as prefix `http://radioter.io/users/` + input (NB: display prefix says `/users/`, real route is `/user/:key`); Information textarea; orange "Update". `POST self`, avatar `POST/DELETE avatar`, validation `api/check/userPermalink` |
| `/profile/password` | "Change password" form → `POST self/changePassword` (old_password, new_password) |
| `/profile/plan` | "SELECT A PLAN": 3 columns — Basic/Free (1 station, 20 listeners, 8h audio, 128K), Extended $2.50/mo (2 stations, 100 listeners, 24h, 320K), Premium $5.00/mo (5 stations, 500 listeners, 120h, 320K); orange "Select" buttons → `/api/v3/acquire?plan_id=`. "PROMO CODE" section: input + gray "Submit" → `POST self/promoCode` |
| `/profile/tracks/` | "MY TRACKS" + right meta "Tracks: **N** \| Stations: **N**". Toolbar: filter "Type artist or title" + "Upload" button. Table: # / Title (round play icon each row) / Artist / Genre / Time; zebra rows; row selection (dark highlight); **right-click context menu** ("+ Add to station playlist ▸", …); **hover tooltip** (dark panel: Track Information — filename, track ID, uploaded, duration; Track Metadata — title/artist/album/genre/track#; Additional Info — "Appears on <station> - N time(s)"). Data: `/api/v3/tracks/library`; actions: `track/upload` (multi-file), `track/edit`, `track/delete`, `track/copy`, `track/changeColor`, preview |
| `/profile/tracks/unused` | Same UI, tracks not used in any station |
| `/profile/streams/` | Stations overview (`views/auth/streams.html`) |
| `/profile/streams/:id` | Station playlist: thin-caps station name + "✏ Edit" (white) + "🗑 Delete" (**red**) buttons; "URL <public link>" line; toolbar: filter + "▶ Listen" + "⤮ Shuffle" + "☁ Upload"; ordered track table like MY TRACKS. Data: `/api/v3/tracks/channel?stream_id=`; actions: `control/*` (play/stop/shuffle/…), `stream/addTracks`, `stream/removeTracks` (unique_ids), `stream/moveTrack` (unique_id + new_index; drag-reorder) |
| `/profile/new-stream` | "CREATE NEW RADIO STATION": cover placeholder + "Change"; Your name; Hashtags (tag input "Type new hashtag here"); Category select (default Uncategorized); Access select ("Public - everyone can find and listen to this radio channel" / private); Permalink (prefix `http://radioter.io/streams/` + input, checked via `api/check/streamPermalink`); Information textarea; orange "Create" → `POST stream/create` |
| `/profile/edit-stream/:id` | Same form pre-filled → `POST stream/modify`, cover via `stream/changeCover` / `removeCover` |

Legacy server route `profile/**` → `DoDashboard` (any deep link serves the SPA).

## Production Quirks (must-know while cloning)

1. **`/new` is shadowed in production by a separate Next.js deployment**:
   `GET /new/` → 308 → `/new` → a Next.js app (assets under `/new/_next/`,
   currently renders "Unauthorized"). The legacy "New stations" page only works
   via client-side navigation. Implication: the production reverse proxy routes
   `/new` to the new app — likely the deployment slot for this clone.
2. **API paths are case-sensitive** (`schedule/timeLine`), errors return
   **HTTP 200 + `code: 0`**, `HEAD` → 501 — see `API.md`.
3. **Popular can be legitimately empty** (needs playback stats) — the empty state
   is a real, reachable UI state.
4. **Search submits only via the dropdown/magnifier**, not Enter.
5. **Fixed 1024px viewport** — no responsive behavior to design.
6. **Player does not survive full page reloads**; survives SPA navigation.
7. Server-set vs Angular-set **titles differ briefly** (flash of server title).
8. Edit-profile shows permalink prefix `/users/`, actual public route is
   `/user/:key`.
9. Cover images come from `/content/streamcovers/<fn>?size=`, avatars from
   `/content/avatars/<fn>?size=` (server-side resize).

## Suggested Cloning Order (by dependency)

1. Global shell: header (+ search & suggest), footer, fonts/CSS foundation.
2. Catalog grid + card component + tab bar (powers 9 routes).
3. Single channel page (+ timeline strip, format menu, tags, similar list).
4. Player (bottom bar + /flow proxy + ICY now-playing).
5. Auth forms (login/signup/recover + static confirmations) + session.
6. Profile shell (sidebar) + overview/edit/password/plan.
7. Track tables (MY TRACKS / station playlist) with context menus, tooltips,
   upload, drag-reorder.
8. Toasts, modals (ngDialog equivalents), 404.
