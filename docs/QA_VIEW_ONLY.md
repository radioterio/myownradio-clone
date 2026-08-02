# QA — View-Only (read-only) Test Guide

Verifying **rendering, navigation, and data display** without changing any data.
Every step here performs **zero write operations**, so it is always safe to run
against the live account. For testing writes (upload / create / edit / delete),
use the companion plan: [QA_MUTATIONS.md](./QA_MUTATIONS.md).

> ⚠️ **There is no staging backend.** The clone proxies all data from the
> **production** legacy backend (`LEGACY_BASE_URL`, e.g. `radioter.io`) using the
> account in `.env` (`TEST_LOGIN`). View-only testing never writes, so it stays
> safe — but never confuse "test account" with "throwaway data": it is a real
> account with real stations and tracks.

---

## Golden rule

Trigger **no writes**. Keep to navigation and inspection.

| ✅ Safe (view-only) | ⛔ Off-limits here (mutates — see [QA_MUTATIONS.md](./QA_MUTATIONS.md)) |
|---|---|
| Navigating, scrolling, hovering | **Save / Update / Create / Delete** buttons |
| Opening a dialog, closing via **Cancel / Close** | The final **Upload** button (selecting files is fine; don't start the upload) |
| Opening a right-click context menu (without clicking an action) | **Submit** (promo), **Change** (password) |
| Playing a stream from the player bar | Drag-to-reorder, **Shuffle**, **Play from here** |
| Reading tooltips, viewing covers/avatars | Bookmark heart, color change, metadata edit |

Playing audio (`/flow`) is read-only — listening does not mutate anything.

---

## Prerequisites

1. Dev server running:
   ```bash
   pnpm dev
   ```
2. Logged in with the test account — the header shows **My Profile** / **Logout**.
3. Browser **DevTools → Console** and **Network** open and visible.

---

## Continuous checks (watch these the entire session)

- **Console is error-free.** In particular **zero** React
  *"Encountered two children with the same key"* warnings. (This exact warning
  was a real regression — a list rendering every row twice. See *Invariants*.)
- **No hangs / freezes**, even on the largest lists (400+ tracks).
- **Network: every request is `200`/`304`.** No `4xx`/`5xx`. One expected
  exception: `…/current-track` returns `404`/`409` when a station is not on air.
- **Polling stops on navigation** — after leaving a station page, its
  `current-track` poll should not keep firing.

---

## Page checklist

### Public site
- [ ] `/` — hero, `body.image` background, auth-aware CTA (Listen / Go to profile).
- [ ] `/streams/` `/streams/new/` `/streams/recent/` `/streams/my/` `/streams/bookmarks/` — catalog grids: cards (cover, now-playing line, listeners, heart), tabs, infinite scroll, empty states.
- [ ] `/categories/` — category tiles.
- [ ] `/streams/<key>` — channel page: blurred cover background, format menu (aac+/mp3/m3u), now-playing frame, timeline strip, hashtags, description, similar stations.
- [ ] `/search/<q>` — result count title is correct and **not doubled** (e.g. "**6** radio stations found").
- [ ] Header search suggest dropdown (type ≥1 char), keyboard nav.
- [ ] Player bar — play a stream, confirm live ICY now-playing title updates.

### Profile (all read-only here)
- [ ] `/profile/` — overview: user info, media info (tracks / stations / duration), account plan.
- [ ] `/profile/edit` — form pre-filled (name, country, permalink, info); avatar loads. **Do not** click Update.
- [ ] `/profile/password` — three fields, "I forgot…" link, **Change disabled while empty**.
- [ ] `/profile/tracks/` — library: filter box, Upload button, sortable columns, rows.
- [ ] `/profile/tracks/unused` — unused-tracks list.
- [ ] `/profile/streams` — stations list: 8 rows, actions, listening-now, track counts, durations.
- [ ] `/profile/streams/<id>` — **each** station's playlist (open all of them, see below).
- [ ] `/profile/new-stream` — empty create form; **Create disabled while name empty**. Don't submit.
- [ ] `/profile/edit-stream/<id>` — pre-filled (name, hashtag pills, category, access, permalink, cover). Don't submit.
- [ ] `/profile/plan` — Basic/Extended/Premium table + promo input (**Submit disabled while empty**).

### Open every station
Open each `/profile/streams/<id>` and confirm it loads without hanging.
As of this writing the account has 8:

| sid | Name | Tracks |
|---|---|---|
| 35 | Cafe Del Mar | 0 (EMPTY state) |
| 118 | Ted Irens Music | 13 |
| 302 | My Own Radio | 125 |
| 312 | Peaceful Radio | 179 |
| 368 | RETROWAVE | 17 |
| 377 | Студенческая флешка 2003 | 430 (large — scroll to end) |
| 380 | MNML+ | 403 (large — scroll to end) |
| 392 | Радіо Україна | 15 |

### Dialogs ("windows") — open only
- [ ] Right-click a track row → context menu appears with all items + submenus (Add to station / Move to stream list every station; Change color lists color groups).
- [ ] **Upload** button → dialog opens (requirements list, drop zone, stream pre-selected, plan time/quota). Close via **Cancel**.
- [ ] Select a row → context menu → **Edit info** → metadata dialog opens (filename shown, checkbox-gated fields). Close via **Close**.

---

## Invariants (what "correct" means — regression catches)

1. **No doubled rows.** Rendered row count **equals** the sidebar/stat count, never 2×. A 13-track station shows **13** rows (not 26); the library shows **200** rows on first page (not 400); the `#` column ends at the true count.
2. **No duplicate React keys** in the console.
3. **Large lists load fully.** Scrolling a 430-track station reaches **430 distinct** rows with no missing middle and no hang.
4. **One "now on air" row** blinks per station (not two).
5. **Unicode renders** — Cyrillic/Ukrainian station and track names display correctly.
6. **Empty station** shows the `EMPTY` placeholder.
7. **Counts are consistent** across overview, sidebar, and the streams list.

---

## Browser-probe snippets (optional, for repeatable checks)

Run these in the DevTools console (or via the in-app browser's JS tool). All are
read-only.

**Baseline account snapshot** (also used by the mutation plan):
```js
fetch('/api/v2/self', {headers:{accept:'application/json'}})
  .then(r => r.json())
  .then(({data}) => JSON.stringify({
    login: data.user.login,
    tracks_count: data.user.tracks_count,
    streams_count: data.user.streams_count,
    tracks_duration: data.user.tracks_duration,
    streams: data.streams.map(s => ({sid: s.sid, name: s.name, tracks: s.tracks_count})),
  }, null, 2));
```

**Row-doubling / duplicate probe** (run on any track or playlist page):
```js
(() => {
  const bodies = document.querySelectorAll('table.tracks tbody');
  const rows = [...bodies[bodies.length-1].querySelectorAll('tr')]
    .filter(r => r.querySelectorAll('td').length >= 6);
  const sig = rows.map(r => {
    const c = r.querySelectorAll('td');
    return [c[2], c[3], c[5]].map(x => x?.textContent?.trim()).join('|');
  });
  const seen = new Map(); for (const s of sig) seen.set(s, (seen.get(s)||0)+1);
  return JSON.stringify({
    renderedRows: rows.length,
    distinctRows: seen.size,
    duplicatedRows: [...seen.values()].filter(n => n > 1).length, // must be ~0
  });
})();
```

**Expected:** `renderedRows === distinctRows` and `duplicatedRows === 0` (a
handful of genuinely repeated titles is fine — compare against the station's real
track count).

---

## Sign-off

- [ ] Every page above loaded without error.
- [ ] Console clean (no key warnings, no exceptions).
- [ ] No 4xx/5xx network responses (except expected `current-track` 404/409).
- [ ] No doubled rows anywhere; large lists loaded fully; no hangs.
- [ ] All 8 stations opened; dialogs opened and closed.
