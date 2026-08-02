import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getCategoryChannels } from "@/lib/api/endpoints/channels";
import { htmlEscape } from "@/lib/text";
import { NO_STREAMS_CREATE_NEW, SITE_TITLE } from "@/lib/site";
import { CatalogPageShell } from "@/components/catalog/CatalogPageShell";

type Params = { params: Promise<{ id: string }> };

const firstPage = cache((id: string) => getCategoryChannels(id));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const result = await firstPage(decodeURIComponent(id));
  if (!result.ok) return { title: SITE_TITLE };
  const category = (result.data as Record<string, unknown>)["category"] as
    | { category_name?: string }
    | undefined;
  // Legacy sets document.title through htmlEscape (quirk preserved).
  return { title: `${htmlEscape(category?.category_name ?? "")} on ${SITE_TITLE}` };
}

export default async function CategoryPage({ params }: Params) {
  const { id } = await params;
  const decoded = decodeURIComponent(id);
  const result = await firstPage(decoded);
  // Legacy: failed category resolve navigates to /categories/.
  if (!result.ok) redirect("/categories/");

  const category = (result.data as Record<string, unknown>)["category"] as
    | { category_name?: string }
    | undefined;

  return (
    <CatalogPageShell
      initial={result.data}
      loadUrl={`/api/v2/channels/category?category_name=${encodeURIComponent(decoded)}`}
      title={{ kind: "category", name: category?.category_name ?? "" }}
      emptyHtml={NO_STREAMS_CREATE_NEW}
    />
  );
}
