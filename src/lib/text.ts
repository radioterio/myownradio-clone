// Hardcoded English text helpers (formerly the i18n plural/interpolation
// engine). Plain labels are inlined directly at their call sites; these helpers
// cover the cases that need runtime logic: count-based plurals and HTML strings
// that interpolate user-controlled values (escaped for safe innerHTML).

export function htmlEscape(source: unknown): string {
  if (source === undefined || source === null) return "";
  return String(source)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&#034;")
    .replace(/'/g, "&#039;");
}

// --- plain-text plurals (channel stat tooltips) ---

export function streamPlayedTimes(count: number): string {
  if (count === 0) return "This radio station never played";
  if (count === 1) return "This radio station played 1 time";
  return `This radio station played ${count} times`;
}

export function streamBookmarkedTimes(count: number): string {
  if (count === 0) return "This radio station has no bookmarks";
  if (count === 1) return "This radio station bookmarked by 1 user";
  return `This radio station bookmarked by ${count} users`;
}

export function usersListening(count: number): string {
  if (count === 0) return "This radio station has no listeners";
  if (count === 1) return "1 user listening to this radio station";
  return `${count} users listening to this radio station`;
}

// --- HTML confirm dialogs (interpolate escaped names/filenames) ---

// Legacy plural key order: exact count, then "*1" suffix (singular), then other.
// count 1 uses the first track's filename; 11 is plural; other N ending in 1 is
// singular; everything else plural. Preserved verbatim.
function trackWord(count: number): string {
  if (count === 11) return "tracks";
  return String(count).endsWith("1") ? "track" : "tracks";
}

type NamedTrack = { filename: string };

export function deleteFromAccountConfirm(tracks: NamedTrack[]): string {
  const count = tracks.length;
  if (count === 1) {
    return `Delete <b>${htmlEscape(tracks[0]?.filename)}</b> from your library?`;
  }
  return `Delete <b>${count}</b> ${trackWord(count)} from your library?`;
}

export function deleteFromStreamConfirm(tracks: NamedTrack[], streamName: string): string {
  const count = tracks.length;
  const to = `<b>${htmlEscape(streamName)}</b>`;
  if (count === 1) {
    return `Delete track <b>${htmlEscape(tracks[0]?.filename)}</b> from ${to}?`;
  }
  return `Delete <b>${count}</b> ${trackWord(count)} from ${to}?`;
}

export function moveTracksConfirm(tracks: NamedTrack[], streamName: string): string {
  const count = tracks.length;
  const to = `<b>${htmlEscape(streamName)}</b>`;
  if (count === 1) {
    return `Move <b>${htmlEscape(tracks[0]?.filename)}</b> to ${to}?`;
  }
  return `Move <b>${count}</b> ${trackWord(count)} to ${to}?`;
}
