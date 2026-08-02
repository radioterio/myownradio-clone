// Shared shape of the four /static/* confirmation pages.
import Link from "next/link";
import { T } from "@/lib/i18n/T";

export function StaticConfirmation({
  titleKey,
  titleUppercase = true,
  hintKey,
  linkHref,
  linkKey,
}: {
  titleKey: string;
  titleUppercase?: boolean;
  hintKey: string;
  linkHref: string;
  linkKey: string;
}) {
  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <h1>
            <i className="icon-done"></i>
            <T k={titleKey} filter={titleUppercase ? "uppercase" : undefined} />
          </h1>
          <div className="hint top">
            <T k={hintKey} />
          </div>
          <Link className="right" href={linkHref} type="button">
            <T k={linkKey} />
          </Link>
        </div>
      </div>
    </div>
  );
}
