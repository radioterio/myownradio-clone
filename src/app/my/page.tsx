import type { Metadata } from "next";
import { getMyChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `Your radio stations on ${SITE_TITLE}` };

export default async function MyChannelsPage() {
  const result = await getMyChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/my"
      titleSpec={{ kind: "pluralize", key: "FR_CHANNELS_BY_YOU_TITLE" }}
      emptyKey="FR_NO_STREAMS_BY_USER"
    />
  );
}
