# QA — Mutations (write) Test Plan

How to test **write operations** — upload, create, edit, reorder, delete — safely
on the live account. For non-mutating checks, see
[QA_VIEW_ONLY.md](./QA_VIEW_ONLY.md).

> ⚠️ **These are real writes to the production legacy backend.** The clone has no
> staging backend — every Server Action proxies to `LEGACY_BASE_URL` and mutates
> the real account in `.env` (`TEST_LOGIN`). Treat every step as production.

---

## 🔒 Safety rules (read first)

1. **Never touch existing data.** Do **not** modify, rename, recolor, reorder,
   shuffle, set-on-air, delete, or edit the **existing stations** (the 8 below)
   or the **existing library tracks** (1317). No exceptions.
2. **All mutation tests run on _new_ artifacts you create for the test:**
   - **Test stations** you create (named with the `ZZZ-QA` prefix, see below).
   - **Test tracks** you upload fresh for the test.
3. **Mind the blast radius.** Some operations act on a **track in the library**,
   so they affect the track **in every station that contains it** — including
   existing ones. Only ever apply those to **freshly-uploaded test tracks that
   exist nowhere else.** (See the inventory's *Blast radius* column.)
4. **On-air controls are live.** `Play`/`Stop`/`Shuffle`/`Play-from-here` change a
   station's live broadcast state — only ever run them on a **test station**.
5. **Account-global ops can't be sandboxed** (profile, password, promo, avatar,
   bookmarks). Follow the special handling in Phase 9 — mostly *capture → change
   → restore*, or *don't submit*.
6. **Snapshot before, verify after.** Record the baseline, and at the end confirm
   the account is back to it: **8 stations, 1317 tracks**, existing names/counts
   unchanged.
7. **Naming:** prefix every test station with **`ZZZ-QA-DELETE-ME`** so test
   artifacts sort last and are unmistakable during cleanup.

### Existing stations — DO NOT TOUCH

| sid | Name | Tracks |
|---|---|---|
| 35 | Cafe Del Mar | 0 |
| 118 | Ted Irens Music | 13 |
| 302 | My Own Radio | 125 |
| 312 | Peaceful Radio | 179 |
| 368 | RETROWAVE | 17 |
| 377 | Студенческая флешка 2003 | 430 |
| 380 | MNML+ | 403 |
| 392 | Радіо Україна | 15 |

Baseline: **login `admin` · 1317 tracks · 8 stations · duration 433535224 ms.**

---

## Prerequisites

- Dev server running (`pnpm dev`), logged in as the test account.
- A few **small test audio files** ready to upload. Accepted per the uploader:
  - **Formats:** mp3, flac, ogg, m4a, ape, aac, mod, xm, s3m, stm, it.
  - **Size:** ≤100 MB (client hard cap 512 MB).
  - **Duration:** 15 seconds – 240 minutes.
  - Prefer short (~15–30 s) clips so uploads and durations are quick to verify.
- DevTools Console + Network open. Keep the **baseline snapshot** (below) handy.

---

## Mutation inventory

Every write the app can make, where it lives, and what it touches.

| Operation | UI location | Server action → endpoint | Blast radius | Test on |
|---|---|---|---|---|
| Upload track | Upload dialog | `uploadTrackFile` → `POST /api/v2/track/upload` | Adds a **new** library track (+ optional station) | ✅ creates test data |
| Create station | New-stream form | `createStream` → `POST /api/v2/stream/create` | New station | ✅ creates test data |
| Edit station | Edit-stream form | `modifyStream` → `POST /api/v2/stream/modify` | That station only | ⚠️ test station only |
| Change / remove cover | Edit-stream | `changeCover` / `removeCover` → `POST /api/v2/stream/{changeCover,removeCover}` | That station only | ⚠️ test station only |
| Delete station | Playlist "Delete" | `deleteStream` → `POST /api/v2/stream/delete` | Removes that station (tracks stay in library) | ⚠️ test station only |
| Add tracks to station | Context menu | `addTracksToStream` → `POST /api/v2/stream/addTracks` | Target **station playlist** (a reference) | ⚠️ test station only |
| Remove from station | Context menu | `removeTracksFromStream` → `POST /api/v2/stream/removeTracks` | That **station playlist** only (track stays in library) | ⚠️ test station only |
| Reorder track | Drag row | `moveTrack` → `POST /api/v2/stream/moveTrack` | That **station playlist** only | ⚠️ test station only |
| Shuffle | "Shuffle" | `controlShuffle` → `POST /api/v2/control/shuffle` | That station's live order | ⚠️ test station only |
| Play / Stop | (control) | `controlPlay` / `controlStop` → `POST /api/v2/control/{play,stop}` | That station's **live on-air** state | ⚠️ test station only |
| Play from here | Context menu | `controlSetCurrentTrack` → `POST /api/v2/control/setCurrentTrack` | That station's live cursor | ⚠️ test station only |
| **Edit track metadata** | Edit-info dialog | `editTrack` → `POST /api/v2/track/edit` | **The track in the LIBRARY → every station using it** | 🔴 test track only |
| **Change track color** | Context menu | `changeTracksColor` → `POST /api/v2/track/changeColor` | **The track in the LIBRARY → every station using it** | 🔴 test track only |
| **Delete track** | Context menu | `deleteTracks` → `POST /api/v2/track/delete` | **Removes from LIBRARY entirely (all stations)** | 🔴 test track only |
| Update profile | Edit profile | `updateProfile` → `POST /api/v2/self` | Whole account profile | 🟠 capture → restore |
| Upload / remove avatar | Edit profile | `uploadAvatar` / `removeAvatar` → `POST/DELETE /api/v2/avatar` | Account avatar | 🟠 restore original |
| Change password | Change password | `changePassword` → `POST /api/v2/self/changePassword` | **Account credentials (lock-out risk)** | ⛔ do not submit |
| Submit promo code | Plan page | `submitPromoCode` → `POST /api/v2/self/promoCode` | **Account plan (billing)** | ⛔ invalid-code path only |
| Toggle bookmark | Card / channel heart | `toggleBookmark` → `PUT/DELETE bookmark` | Account bookmark list | 🟠 bookmark a *new* channel, then undo |

Legend: ✅ creates disposable test data · ⚠️ safe only on a test station ·
🔴 hits the shared library — **test tracks only** · 🟠 reversible with care ·
⛔ do not actually perform.

---

## Baseline snapshot

Run before starting **and** after teardown; the two must match.

```js
fetch('/api/v2/self', {headers:{accept:'application/json'}})
  .then(r => r.json())
  .then(({data}) => JSON.stringify({
    tracks_count: data.user.tracks_count,       // baseline 1317
    streams_count: data.user.streams_count,     // baseline 8
    tracks_duration: data.user.tracks_duration, // baseline 433535224
    streams: data.streams.map(s => ({sid: s.sid, name: s.name, tracks: s.tracks_count})),
  }, null, 2));
```

Save the output. Every existing `sid`, name, and track count must be identical at
the end.

---

## Test plan (phased)

Run in order. Each phase says **Goal · Steps · Expected · Safety**. Every mutation
is confined to test artifacts.

### Phase 0 — Baseline
- **Goal:** capture the starting state.
- **Steps:** run the baseline snapshot; note 1317 / 8 and the 8 sids.
- **Expected:** matches the table above.

### Phase 1 — Create the sandbox station
- **Goal:** exercise `createStream`.
- **Steps:** `/profile/new-stream` → Name `ZZZ-QA-DELETE-ME 1` → pick a category /
  access → Create.
- **Expected:** you land on `/profile/streams/` (the stations list); the new
  station appears there and in the sidebar with **0 tracks**; `streams_count` is
  now **9**. (Only *editing* a station redirects to its playlist.)
- **Safety:** brand-new station — nothing existing touched.

### Phase 2 — Upload test tracks
- **Goal:** exercise `uploadTrackFile` and create disposable tracks.
- **Steps:** open **Upload** (from the sandbox), select 2–3 small clips, set the
  "add to stream" selector to `ZZZ-QA-DELETE-ME 1`, Upload.
- **Expected:** progress bar completes; sandbox shows the N tracks; library
  `tracks_count` is now **1317 + N**. **Record the uploaded tids** (hover a row /
  network) — these are your only 🔴-safe tracks.
- **Safety:** only new tracks added; existing library untouched.

### Phase 3 — Track library ops (🔴 test tracks only)
- **Goal:** `editTrack`, `changeTracksColor`.
- **Steps:** in the sandbox, select an uploaded test track → **Edit info** →
  check a field (e.g. Title) → Save. Then context menu → **Change color** → pick a color.
- **Expected:** the metadata/color change persists on reload (and only on the
  test track).
- **Safety:** **confirm the tid is one you uploaded.** Never edit/recolor a
  pre-existing track — it would change that track inside existing stations.

### Phase 4 — Playlist ops (⚠️ sandbox only)
- **Goal:** `addTracksToStream`, `moveTrack`, `removeTracksFromStream`,
  `controlShuffle`, `controlSetCurrentTrack`.
- **Steps (all inside `ZZZ-QA-DELETE-ME 1`):**
  1. Drag a row to reorder → `moveTrack`.
  2. **Shuffle** → order changes.
  3. Select a row → **Play from here**.
  4. Select a row → context menu → **Remove from station playlist** (the track
     stays in the library — verify `tracks_count` unchanged).
- **Expected:** playlist order / membership updates; library count unaffected by
  remove-from-station.
- **Safety:** only the sandbox's live state changes.

### Phase 5 — Edit station + cover (⚠️ second test station)
- **Goal:** `modifyStream`, `changeCover`, `removeCover`.
- **Steps:** create `ZZZ-QA-DELETE-ME 2`; on its edit form change name, hashtags,
  category, access, permalink → Update; set a cover image; then remove it.
- **Expected:** each field persists on reload; permalink-availability check runs
  as you type; cover appears then clears.
- **Safety:** test station only. Use a unique permalink so you don't collide with
  a real one.

### Phase 6 — Cross-station move (⚠️ two test stations)
- **Goal:** `addTracksToStream` + `removeTracksFromStream` combo ("Move to stream").
- **Steps:** in sandbox 1, select a test track → context menu → **Move to stream**
  → `ZZZ-QA-DELETE-ME 2`.
- **Expected:** the track leaves sandbox 1's playlist and appears in sandbox 2;
  library `tracks_count` unchanged (it's a reference move).
- **Safety:** both endpoints target test stations only.

### Phase 7 — Delete tracks from the library (🔴 test tracks only)
- **Goal:** `deleteTracks`.
- **Steps:** in a sandbox, select the **uploaded test tracks** → context menu →
  **Delete tracks** → confirm.
- **Expected:** they vanish from the library and every sandbox; `tracks_count`
  returns to **1317**.
- **Safety:** triple-check the selection contains only your uploaded tids. This is
  irreversible and library-wide.

### Phase 8 — Delete the sandboxes (⚠️ test stations)
- **Goal:** `deleteStream`.
- **Steps:** open each `ZZZ-QA-DELETE-ME` station → **Delete** → confirm.
- **Expected:** they disappear from the sidebar/list; `streams_count` returns to **8**.

### Phase 9 — Account-global ops (careful; optional)
Only if these paths need coverage. Do not sandbox — handle individually.

- **Bookmark (🟠):** on the public catalog, bookmark a channel that is **not
  already bookmarked**, verify the heart + `/streams/bookmarks/`, then
  **unbookmark the same one**. Leave pre-existing bookmarks alone.
- **Profile (🟠):** record current values (name `myownradio`, country Ukraine,
  info `123`, permalink `myownradio`). Change one, Update, verify, then **restore
  the original values** and Update again.
- **Avatar (🟠):** skip, or upload then re-upload the **original** image. Don't
  leave the account without its avatar.
- **Password (⛔):** **do not submit.** Verify client-side validation only
  (empty, <6 chars, mismatch, disabled button). Submitting risks lock-out and
  desyncs `.env` `TEST_PASSWORD`.
- **Promo (⛔):** submit an **invalid** code only, to verify the error message.
  Never submit a real code — it changes the account plan.

### Phase 10 — Teardown & verify baseline
- **Goal:** prove nothing existing changed.
- **Steps:** re-run the baseline snapshot.
- **Expected:** **8 stations, 1317 tracks, duration 433535224**, and every
  existing `sid` / name / track count identical to Phase 0. No `ZZZ-QA` stations
  remain.

---

## Cleanup checklist

- [ ] All `ZZZ-QA-DELETE-ME` stations deleted (`streams_count` = 8).
- [ ] All uploaded test tracks deleted (`tracks_count` = 1317).
- [ ] `tracks_duration` back to baseline.
- [ ] Any test bookmark removed.
- [ ] Profile fields restored (name/country/info/permalink).
- [ ] Avatar unchanged.
- [ ] Password **not** changed; plan **not** changed.
- [ ] Baseline snapshot re-run and matches Phase 0.

---

## Notes on expected behavior

- Actions return `{ ok, message }`; the UI shows `message` verbatim in a toast —
  errors are HTTP `200` with `code: 0`, so a failed write still renders a message
  rather than throwing.
- Uploaded tracks always enter the **library** (`My Tracks`) even when uploaded
  "into" a station; that's why cleanup deletes them via **Delete tracks**.
- `Remove from station playlist` ≠ `Delete tracks`: the former only drops the
  playlist reference; the track (and its library count) survives.
