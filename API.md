# API Documentation

This document is generated from the actual route handlers in
`application/classes/Framework/Handlers/` and verified against the live API at
https://radioter.io/. Handler paths below are relative to that directory.

## Routing Convention

There is no route table for the API — URLs map directly to handler classes:

- URL path → class: `/api/v2/user/login` → `Framework\Handlers\api\v2\user\DoLogin`
  (last segment becomes `Do<Segment>`).
- HTTP method → class method: `GET` → `doGet`, `POST` → `doPost`, `PUT` → `doPut`,
  `DELETE` → `doDelete`.
- **URLs are case-sensitive** (class autoloading is file-based). E.g.
  `/api/v2/schedule/timeLine` works; `/api/v2/schedule/timeline` does NOT (it falls
  through to the SPA HTML page with a 404).
- A request with an unsupported HTTP method returns `501 Not Implemented`
  (this includes `HEAD` requests — probe with `GET`).
- Unknown paths fall through to the Angular SPA template (HTTP 404 + HTML page).

Besides `/api/v2/`, there are additional prefixes: `/api/v3/`, `/api/check/`,
`/api/exists/`, and content/streaming endpoints (see below).

## Authentication

Session-based authentication using a **JWT (HS256) stored in a cookie** named
`secure_session` (`Framework\Services\HttpSession`).

- Cookie lifetime: 30 days; path `/`. The cookie is (re)issued whenever the session
  data is modified by a request.
- The JWT payload is `{ id: <session_id>, data: <session key/value map> }`, signed
  with the server-side key `config('jwt.key')`.

### Authentication Flow

1. **Login:** `POST /api/v2/user/login` — on success the response contains the user
   object and the `secure_session` cookie is set.
2. **Authenticated requests:** send the `secure_session` cookie.
3. **Logout:** `DELETE /api/v2/self`.
4. The `remember` parameter on login is accepted but **ignored** by the handler.

### Authentication Errors

**Important:** authentication (and most other) errors are returned with
**HTTP status 200**, not 401. Distinguish success from failure by the `code` field
in the JSON envelope, not the HTTP status.

Real example (unauthenticated `GET /api/v2/self`):

```json
{
  "code": 0,
  "message": "To use this feature you need to be <a href='/login/'>authorized</a>",
  "data": null
}
```

Note: error messages are localized (i18n) and may contain HTML.

## Response Format

All API endpoints respond with a standard JSON envelope:

```json
{
  "code": 1,
  "message": "OK",
  "data": { ... }
}
```

- `code`: `1` = success, `0` = error.
- `message`: `"OK"` on success; a human-readable (localized, possibly HTML) error
  message on failure.
- `data`: payload (shape varies per endpoint); `null` on error and for most
  mutating endpoints.

Missing/invalid arguments also come back as HTTP 200 with `code: 0`, e.g.
`{"code":0,"message":"No value for argument \"query\" specified","data":null}`.

Responses are gzip-encoded (`ob_gzhandler`) with
`Content-Type: application/json; charset=utf-8`.

## Pagination

List endpoints accept:

- `offset` (integer, default 0)
- `limit` (integer) — for `/api/v2/channels/*` lists the default **and maximum** is
  50 (`ChannelsCollection::CHANNELS_PER_REQUEST_MAX`).

## Common Objects

### Channel (list item)

Returned by `/api/v2/channels/*` list endpoints (verified live):

```json
{
  "sid": 535,
  "uid": 469,
  "name": "Channel Name",
  "permalink": "channel-permalink",
  "info": "Description",
  "hashtags": "tag1, tag2",
  "access": "PUBLIC",
  "status": 1,
  "cover": "stream00535_XXXX.png",
  "cover_background": null,
  "created": 1750000000,
  "bookmarks_count": 10,
  "listeners_count": 5,
  "is_featured": 0,
  "playbacks": 100,
  "bookmarked": false,
  "now_playing": "Artist - Title",
  "time_left": 120
}
```

### Stream (detail)

Returned by `/api/v2/streams/getOne` (verified live). Same fields as the channel
item plus: `category`, `tracks_count`, `tracks_duration`, `cover_url`, `key`
(permalink or sid), `hashtags_array`, `url`, and an `owner` object
(`uid`, `name`, `permalink`, `avatar`, `avatar_url`, `key`, …).

### User

Built by `REST\Users::getUserByID()` from `mor_users_view`:

`uid`, `name`, `permalink`, `avatar`, `avatar_url`, `streams_count`,
`tracks_count`, `info`, `plan_id`, `country_id`, `tracks_duration`,
`plan_expires`, `plan_data` (row from `mor_plans_view` or null), `key`
(permalink or uid), plus `login` where the caller requests it (login/self).

**Note:** the user object does **not** contain an `email` field.

### ID parameters

Stream/channel and user lookups accept either the numeric ID or the permalink
(verified: `streams/getOne?stream_id=martas-vk` works).

## Endpoints: /api/v2

Legend: **Auth** = requires a valid session; errors otherwise (HTTP 200,
`code: 0`). Parameters marked `*` are required.

### Authentication & User Management

| Method | Path | Auth | Parameters (body unless noted) |
|---|---|---|---|
| POST | `/api/v2/user/login` | – | `login`\*, `password`\*, `remember` (ignored) |
| POST | `/api/v2/user/fbLogin` | – | `token`\* (Facebook access token) |
| POST | `/api/v2/user/signUpBegin` | – | `email`\* (sends registration letter) |
| POST | `/api/v2/user/signUpComplete` | – | `code`\*, `login`\*, `password`\*, `name`, `info`, `permalink`, `country_id` |
| POST | `/api/v2/user/passwordResetBegin` | – | `login`\* (login or email) |
| POST | `/api/v2/user/passwordResetComplete` | – | `code`\*, `password`\* |

`login` response `data` = User object (with `login` field). Login/fbLogin also set
the `secure_session` cookie.

### Self

| Method | Path | Auth | Parameters |
|---|---|---|---|
| GET | `/api/v2/self` | ✔ | – |
| POST | `/api/v2/self` | ✔ | `name`\*, `info`, `permalink`, `country_id` (profile edit — **not** email) |
| PUT | `/api/v2/self` | – | `login`\*, `password`\*, `remember` — alternate login; `data` = auth token |
| DELETE | `/api/v2/self` | – | – (logout; clears session) |
| POST | `/api/v2/self/changePassword` | ✔ | `old_password`\*, `new_password`\* |
| POST | `/api/v2/self/delete` | ✔ | `password`\* (delete account) |
| POST | `/api/v2/self/options` | ✔ | `options` (object of option key/values; response = full options object) |
| POST | `/api/v2/self/promoCode` | ✔ | `code`\* |
| GET | `/api/v2/me` | ✔ | – (auth check; sets `User-Id` response header, `data` = null) |

`GET /api/v2/self` response `data`:

```json
{
  "user": { ...User object... },
  "streams": [ ...user's streams... ],
  "client_id": "client_id_string"
}
```

(Also sets a `User-Id: <uid>` response header.)

### Avatar

| Method | Path | Auth | Parameters |
|---|---|---|---|
| POST | `/api/v2/avatar` | ✔ | multipart file (first uploaded file is used; field name irrelevant); `data` = new avatar URL |
| GET | `/api/v2/avatar` | ✔ | – (`data` = current avatar URL) |
| DELETE | `/api/v2/avatar` | ✔ | – (remove avatar) |

### Channels (public catalog)

All GET; query parameters. Lists return `data.channels = { count, items: [Channel] }`.

| Path | Parameters | Notes |
|---|---|---|
| `/api/v2/channels/all` | `offset`, `limit` | |
| `/api/v2/channels/popular` | `offset`, `limit` | |
| `/api/v2/channels/new` | `offset`, `limit` | |
| `/api/v2/channels/recent` | `offset`, `limit` | recently played |
| `/api/v2/channels/random` | – | **`data` = single Channel object** (not a list) |
| `/api/v2/channels/one` | `stream_id`\* | ID or permalink |
| `/api/v2/channels/search` | `query`\*, `offset`, `limit` | `data` also echoes `query` |
| `/api/v2/channels/suggest` | `query`\* | up to 5 suggestions |
| `/api/v2/channels/category` | `category_name`\*, `offset`, `limit` | category permalink/name, not numeric id |
| `/api/v2/channels/tag` | `tag`\*, `offset`, `limit` | |
| `/api/v2/channels/user` | `key`\*, `offset`, `limit` | user ID or permalink |
| `/api/v2/channels/similar` | `stream_id`\*, `offset`, `limit` | |
| `/api/v2/channels/my` | `offset`, `limit` — **Auth** | |
| `/api/v2/channels/bookmarks` | `offset`, `limit` — **Auth** | |

### Streams (legacy read API)

All GET; query parameters.

| Path | Parameters | Notes |
|---|---|---|
| `/api/v2/streams/getOne` | `stream_id`\* | Stream detail object |
| `/api/v2/streams/getOneWithSimilar` | `stream_id`\* | |
| `/api/v2/streams/getList` | `filter`, `category`, `offset`, `limit` | `filter` supports `#hashtag` prefix |
| `/api/v2/streams/getStreamsByUser` | `user`\* | user ID or permalink |
| `/api/v2/streams/getSimilarTo` | `stream_id`\* | |
| `/api/v2/streams/getBookmarks` | `offset` — **Auth** | |
| `/api/v2/streams/getNowPlaying` | `stream_id`\* | |
| `/api/v2/streams/getSchedule` | `stream_id`\* | |
| `/api/v2/streams/getRecent` | `offset`, `limit` | |

### Stream Management

All POST, **Auth** required (ownership enforced by models).

| Path | Parameters |
|---|---|
| `/api/v2/stream/create` | `name`\*, `info`, `tags`, `permalink`, `category`, `access` (default `PUBLIC`), optional cover file (multipart); `data` = created stream |
| `/api/v2/stream/modify` | `stream_id`\*, `name`\*, `info`, `tags`, `permalink`, `category`, `access` |
| `/api/v2/stream/changeCover` | `stream_id`\* + cover file (multipart) |
| `/api/v2/stream/removeCover` | `stream_id`\* |
| `/api/v2/stream/delete` | `stream_id`\* |
| `/api/v2/stream/addTracks` | `stream_id`\*, `tracks`\* (comma-separated track IDs), `up_next` |
| `/api/v2/stream/removeTracks` | `stream_id`\*, `unique_ids`\* (comma-separated playlist unique IDs) |
| `/api/v2/stream/moveTrack` | `stream_id`\*, `unique_id`\*, `new_index`\* |
| `/api/v2/stream/moveTracksToStream` | **empty stub — not implemented** (accepts request, does nothing) |

Note: playlist entries are addressed by `unique_id` (an entry's unique ID within
the stream playlist), not by `track_id`.

### Tracks

**Auth** required (ownership enforced).

| Method | Path | Parameters |
|---|---|---|
| POST | `/api/v2/track/upload` | multipart file(s) + `stream_id` (optional), `up_next`; `data.tracks` = uploaded track objects (multiple files supported) |
| POST | `/api/v2/track/edit` | `track_id`\*, `artist`, `title`, `album`, `track_number`, `genre`, `date`, `color_id`, `cue`, `buy`, `can_be_shared` |
| POST | `/api/v2/track/delete` | `track_id`\* |
| POST | `/api/v2/track/copy` | `track_id`\*, `stream_id`, `up_next` |
| POST | `/api/v2/track/changeColor` | `track_id`\*, `color_id`\* (color group ID, not a hex color) |
| GET | `/api/v2/track/preview` | `track_id`\* — **streams the audio preview** (not JSON) |
| GET | `/api/v2/tracks/getTrackDetails` | `track_id`\* |

### Stream Control (radio playback control)

All POST, **Auth** required. Parameter: `stream_id`\* unless noted.

| Path | Parameters |
|---|---|
| `/api/v2/control/play` | `stream_id`\* |
| `/api/v2/control/stop` | `stream_id`\* |
| `/api/v2/control/playNext` | `stream_id`\* |
| `/api/v2/control/playPrevious` | `stream_id`\* |
| `/api/v2/control/playRandom` | `stream_id`\* |
| `/api/v2/control/shuffle` | `stream_id`\* |
| `/api/v2/control/setCurrentTrack` | `stream_id`\*, `unique_id`\* (playlist entry) |
| `/api/v2/control/notify` | `stream_id`\* (notifies streamers of playlist change) |
| `/api/v2/control/optimize` | `stream_id`\* (defragments playlist track order) |

### Bookmarks

Query-string parameters (even for PUT/DELETE). **Auth** required.

| Method | Path | Parameters |
|---|---|---|
| PUT | `/api/v2/bookmark` | `?stream_id=`\* — add bookmark |
| DELETE | `/api/v2/bookmark` | `?stream_id=`\* — remove bookmark |

### Schedule

All GET. **Note the camelCase `timeLine` path.**

| Path | Parameters | Notes |
|---|---|---|
| `/api/v2/schedule/timeLine` | `channel_id`\* | `data` = array of track objects around now (tid, filename, artist, title, album, duration, color, likes, …) |
| `/api/v2/schedule/upcoming` | `channels` (comma-separated channel IDs) | upcoming track change info |
| `/api/v2/schedule/onSelectedChannels` | `stream_ids`\* (comma-separated) | now playing on the given channels |

### Misc

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/v2/categories` | – | `data.categories` = category list |
| GET | `/api/v2/countries` | – | country list |
| GET | `/api/v2/getCollection` | – | no parameters; `data` = `{ countries, categories, groups, genres, access }` (reference data in one call) |
| GET | `/api/v2/getLink` | – | `stream_id`\*; `data.stream` = stream object |
| GET | `/api/v2/users/getAll` | – | `offset`, `limit`, `filter` |
| GET | `/api/v2/stats/listeners` | – | **no parameters**; `data` = current number of active listeners across the site (plain integer) |

## Endpoints: /api/check and /api/exists (form validation)

All POST with parameter `field`\* (the value to validate). Used for signup/settings
form validation.

| Path | Auth | Checks |
|---|---|---|
| `/api/check/email` | – | email is valid/unused |
| `/api/check/login` | – | login is valid/unused |
| `/api/check/userPermalink` | ✔ | user permalink available |
| `/api/check/streamPermalink` | ✔ | stream permalink available (extra param `context` = stream id) |
| `/api/exists/login` | – | login exists |

## Endpoints: /api/v3

| Method | Path | Auth | Parameters / Notes |
|---|---|---|---|
| GET | `/api/v3/acquire` | ✔ | `plan_id` — start plan purchase (also mounted at `/subscribe`) |
| POST | `/api/v3/payment` | – | `data`\*, `signature`\* — payment provider (LiqPay-style) callback |
| GET | `/api/v3/tracks/channel` | ✔ | `stream_id`\*, `offset`, `limit` — tracks of a channel |
| GET | `/api/v3/tracks/library` | ✔ | `offset`, `limit` — user's whole track library |

## Endpoints: /radio-manager (Rust backend)

A separate Rust service behind the same origin, used by the profile track
tables and the playlist "now" indicator. Same `{code, message, data}` envelope,
but note: **booleans are real booleans** (`can_be_shared`, `is_new`) and `date`
is a **string** — unlike the PHP side. Verified live 2026-08.

| Method | Path | Auth | Parameters / Notes |
|---|---|---|---|
| GET | `/radio-manager/api/v0/tracks/` | ✔ | `offset`, `filter`, `unused` (bool), `row` (sort column 0-4: TrackId/Title/Artist/Genre/Duration), `order` (0/1). Page size = max = **200**. `data` = array of tracks: tid, filename, artist, title, album, track_number, genre, date, buy, cue, duration (ms), color, can_be_shared, is_new |
| GET | `/radio-manager/api/v0/streams/{id}/tracks/` | ✔ | `color_id`, `offset`, `filter`. Owned streams only (foreign id → empty non-200). Track + `t_order`, `time_offset`, `unique_id` |
| GET | `/radio-manager/api/pub/v0/streams/{sid}/current-track` | – | Current playlist entry + `position`; **404/409 when the stream is not playing** |
| GET | `/radio-manager/api/v0/tracks/{tid}/download` | ✔ | Binary download of the original file (legacy opens it via window.open) |

## Content & Streaming Endpoints (non-JSON)

These are registered explicitly in `Framework\Router` (SubRouter) and are used by
the web player and pages. They return binary/redirect/HTML responses, not the JSON
envelope.

| Path | Auth | Notes |
|---|---|---|
| `GET /flow?s=<channel>&f=<format>&client_id=<id>` | – | **The radio stream.** 302-redirects to the actual streamer URL (e.g. `https://radioter.io/r/v3/listen/<id>`). `s`\* = channel ID, `f` = format, `client_id` optional |
| `GET /content/m3u/<stream_id>.m3u` | – | M3U playlist file for the stream (`audio/mpegurl`, download) |
| `GET /content/streamcovers/<fn>?size=<px>` | – | channel cover image (optionally resized) |
| `GET /content/avatars/<fn>?size=<px>` | – | user avatar image (optionally resized) |
| `GET /content/audio/<track_id>` | ✔ | track preview audio (`audio/mp3`) |
| `GET /content/trackinfo/<track_id>` | ✔ | extra track info |
| `GET /getchunk/<id>` | – | audio chunk (`audio/mp3`) |
| `GET /content/getCurrentLocale` | – | current locale info |

Page-rendering routes (`/streams/<id>`, `/user/<id>`, `/category/<name>`,
`/search/<query>`, `/profile/*`, plus the static SPA pages `index`, `login`,
`signup`, `bookmarks`, etc.) return the Angular SPA HTML and are not part of the
JSON API. Internal/ops handlers also exist (`/cron`, `/env`, `/gradient`) and are
not part of the public API.

## Error Handling

- Errors use the standard envelope with `code: 0`; the HTTP status is usually
  still **200** (`ControllerException` carries status 0, which leaves the HTTP
  response code unchanged).
- `501` — HTTP method not supported by the handler (including `HEAD`).
- `404` + HTML — unknown route (SPA fallback page).
- Error `message` strings are produced via i18n keys (`CEX_*` in
  `application/i18n`), e.g. `CEX_NO_USER_BY_LOGIN`,
  `CEX_INCORRECT_LOGIN_OR_PASSWORD`, `CEX_ENTERED_INCORRECT_PASSWORD`,
  `CEX_NO_PERMISSION`, `CEX_MAIN_UN_AUTH_MESSAGE`, `CEX_NO_STREAM` — the client
  receives the translated text, not the key.

## CORS

All responses include:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Headers: *`

## File Uploads

- `multipart/form-data`; the handlers take the uploaded file(s) regardless of
  field name (`HttpFiles::getFirstFile()` / iteration over all files).
- Maximum upload size: 256 MB (`MAX_UPLOAD_FILESIZE` in the Dockerfile — applied
  to PHP `upload_max_filesize`, `post_max_size`, and nginx `client_max_body_size`).
- Audio is processed server-side with FFmpeg; covers/avatars are processed as
  images (JPEG/PNG/GIF).

## Notes

- Stream/channel and user identifiers can be numeric IDs or permalinks.
- `remember` is accepted by login endpoints but ignored; the session cookie always
  lives 30 days.
- Boolean body values are parsed with `boolval()` — use `true`/`false` or `1`/`0`.
- Several endpoints exist but are unused by the current web UI (e.g.
  `/api/v2/me`, `/api/v2/getLink`, `/api/v2/users/getAll`,
  `/api/v2/channels/all`); the Angular app's actual usage is the best guide for
  which endpoints the clone must proxy.
