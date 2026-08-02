import type { Metadata } from "next";
import { getCollection } from "@/lib/api/endpoints/misc";
import { SITE_TITLE } from "@/lib/site";
import { T } from "@/lib/i18n/T";
import { CategoryTiles } from "@/components/catalog/CategoryTiles";

export const metadata: Metadata = { title: `Radio station categories on ${SITE_TITLE}` };

export default async function CategoriesPage() {
  const result = await getCollection();
  const categories = result.ok ? result.data.categories : [];

  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="page-sub-title">
          <T k="FR_CATEGORIES_TITLE" />
        </div>
        <CategoryTiles categories={categories} />
      </div>
    </div>
  );
}
