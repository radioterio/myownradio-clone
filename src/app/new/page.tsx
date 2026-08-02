import type { Metadata } from "next";
import { getNewChannels } from "@/lib/api/endpoints/channels";
import { emptyChannelsPage, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

export const metadata: Metadata = { title: `New radio stations on ${SITE_TITLE}` };

export default async function NewChannelsPage() {
  const result = await getNewChannels();
  return (
    <CatalogPageShell
      initial={result.ok ? result.data : emptyChannelsPage()}
      loadUrl="/api/v2/channels/new"
      titleSpec={{ kind: "translate", key: "FR_CHANNELS_BY_NEW_TITLE" }}
      emptyKey="FR_NO_STREAMS_CREATE_NEW"
    />
  );
}
