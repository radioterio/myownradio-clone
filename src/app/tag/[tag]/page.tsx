import type { Metadata } from "next";
import { getTagChannels } from "@/lib/api/endpoints/channels";
import { htmlEscape } from "@/lib/text";
import { emptyChannelsPage, NO_STREAMS_CREATE_NEW, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

type Params = { params: Promise<{ tag: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `Results for tag "${htmlEscape(decodeURIComponent(tag))}" on ${SITE_TITLE}`,
  };
}

export default async function TagPage({ params }: Params) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  const result = await getTagChannels(decoded);

  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl={`/api/v2/channels/tag?tag=${encodeURIComponent(decoded)}`}
      title={{ kind: "tag", query: decoded }}
      emptyHtml={NO_STREAMS_CREATE_NEW}
    />
  );
}
