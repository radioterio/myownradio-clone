import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getUserChannels } from "@/lib/api/endpoints/channels";
import { htmlEscape } from "@/lib/i18n";
import { SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

type Params = { params: Promise<{ key: string }> };

const firstPage = cache((key: string) => getUserChannels(key));

function displayName(page: Record<string, unknown>): string {
  const user = page["user"] as { name?: string | null; login?: string } | undefined;
  return user?.name || user?.login || "";
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { key } = await params;
  const result = await firstPage(decodeURIComponent(key));
  if (!result.ok) return { title: SITE_TITLE };
  return {
    title: `${htmlEscape(displayName(result.data as Record<string, unknown>))}'s radio stations on ${SITE_TITLE}`,
  };
}

export default async function UserChannelsPage({ params }: Params) {
  const { key } = await params;
  const decoded = decodeURIComponent(key);
  const result = await firstPage(decoded);
  // Legacy: failed user resolve navigates home.
  if (!result.ok) redirect("/");

  // Legacy controller sets data.name = user.name || user.login for the title.
  const initial = { ...result.data, name: displayName(result.data as Record<string, unknown>) };

  return (
    <CatalogPageShell
      initial={initial}
      loadUrl={`/api/v2/channels/user?key=${encodeURIComponent(decoded)}`}
      titleSpec={{ kind: "pluralize", key: "FR_CHANNELS_BY_USER_TITLE" }}
      emptyKey="FR_NO_STREAMS_BY_USER"
    />
  );
}
