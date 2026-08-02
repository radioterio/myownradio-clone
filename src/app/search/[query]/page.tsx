import type { Metadata } from "next";
import { getSearchChannels } from "@/lib/api/endpoints/channels";
import { htmlEscape } from "@/lib/i18n";
import { emptyChannelsPage, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

type Params = { params: Promise<{ query: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { query } = await params;
  return {
    title: `Search results for request "${htmlEscape(decodeURIComponent(query))}" on ${SITE_TITLE}`,
  };
}

export default async function SearchPage({ params }: Params) {
  const { query } = await params;
  const decoded = decodeURIComponent(query);
  const result = await getSearchChannels(decoded);

  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl={`/api/v2/channels/search?query=${encodeURIComponent(decoded)}`}
      titleSpec={{ kind: "pluralize", key: "FR_CHANNELS_BY_SEARCH_TITLE" }}
      emptyKey="FR_NO_STREAMS_CREATE_NEW"
    />
  );
}
