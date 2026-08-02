export const SITE_TITLE = "Radioterio - Your own web radio station";

// "no streams" messages for the catalog empty states.
export const NO_STREAMS_CREATE_NEW =
  'No streams found for your request. May be you want to <a href="/profile/new-stream">create</a> your own?';
export const NO_STREAMS_BY_USER = "This user has no public streams.";
export const NO_STREAMS_BOOKMARKS = "You have no bookmarked radio stations.";

export function emptyChannelsPage() {
  return { channels: { count: 0, items: [] } };
}
