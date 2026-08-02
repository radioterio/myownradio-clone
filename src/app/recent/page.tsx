import type { Metadata } from "next";
import { getRecentChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, NO_STREAMS_CREATE_NEW, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `Recently updated radio stations on ${SITE_TITLE}` };

export default async function RecentChannelsPage() {
  const result = await getRecentChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/recent"
      title={{ kind: "static", html: "What's recently updated on <b>Radioterio</b>" }}
      emptyHtml={NO_STREAMS_CREATE_NEW}
    />
  );
}
