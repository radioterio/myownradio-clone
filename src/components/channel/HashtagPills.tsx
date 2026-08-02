// Port of the tagsList directive (main.ang.js): comma-separated hashtags →
// green pills linking to /tag/<encodeURI(tag)> (the legacy `escape` filter).
import Link from "next/link";
import { escapeFilter } from "@/lib/format/filters";

export function HashtagPills({ hashtags }: { hashtags: string }) {
  const tags = hashtags.split(",").map((t) => t.trim());
  return (
    <div className="hashtag-wrapper clearFix">
      <div className="taglist-wrapper left">
        <ul className="taglist">
          {tags.map((tag, i) => (
            <li key={`${tag}-${i}`}>
              <Link href={`/tag/${escapeFilter(tag)}`}>{tag}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Inline variant used inside similar-stream rows (no wrapper div). */
export function TagList({ hashtags }: { hashtags: string }) {
  const tags = hashtags.split(",").map((t) => t.trim());
  return (
    <div className="taglist-wrapper">
      <ul className="taglist">
        {tags.map((tag, i) => (
          <li key={`${tag}-${i}`}>
            <Link href={`/tag/${escapeFilter(tag)}`}>{tag}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
