import type { Metadata } from "next";
import { getBookmarkedChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `Bookmarked radio stations on ${SITE_TITLE}` };

export default async function BookmarksPage() {
  const result = await getBookmarkedChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/bookmarks"
      titleSpec={{ kind: "pluralize", key: "FR_CHANNELS_BY_BOOKMARKS_TITLE" }}
      emptyKey="FR_NO_STREAMS_BOOKMARKS"
      variant="bookmarks"
    />
  );
}
