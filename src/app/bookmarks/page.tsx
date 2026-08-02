import type { Metadata } from "next";
import { getBookmarkedChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, NO_STREAMS_BOOKMARKS, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `Bookmarked radio stations on ${SITE_TITLE}` };

export default async function BookmarksPage() {
  const result = await getBookmarkedChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/bookmarks"
      title={{ kind: "bookmarks" }}
      emptyHtml={NO_STREAMS_BOOKMARKS}
      variant="bookmarks"
    />
  );
}
