import type { Metadata } from "next";
import { getPopularChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, NO_STREAMS_CREATE_NEW, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `Popular radio stations on ${SITE_TITLE}` };

export default async function PopularPage() {
  const result = await getPopularChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/popular"
      title={{ kind: "static", html: "What's popular on <b>Radioterio</b>" }}
      emptyHtml={NO_STREAMS_CREATE_NEW}
    />
  );
}
