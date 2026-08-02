"use client";

// The category photo-tile grid (views/categories.html): only categories with
// streams, tile image /images/categories/{category_id + 1}.png (the +1 offset
// is a legacy quirk), black label chip with the category name.

import Link from "next/link";
import { FadeInImg } from "@/components/ui/Cover";

type CategoryRow = Record<string, unknown>;

export function CategoryTiles({ categories }: { categories: CategoryRow[] }) {
  return (
    <ul className="categories_container">
      {categories
        .filter((c) => Number(c.streams_count) > 0)
        .map((c) => (
          <li key={String(c.category_id)}>
            <Link href={`/category/${String(c.category_permalink ?? "")}`}>
              <FadeInImg src={`/images/categories/${Number(c.category_id) + 1}.png`} />
              <div className="fixed">
                <div className="name">
                  <span>{String(c.category_name ?? "")}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
    </ul>
  );
}
