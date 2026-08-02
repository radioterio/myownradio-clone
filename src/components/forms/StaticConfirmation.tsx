// Shared shape of the four /static/* confirmation pages.
import Link from "next/link";

export function StaticConfirmation({
  title,
  hintHtml,
  linkHref,
  linkText,
}: {
  title: string;
  /** May contain HTML (e.g. a link back to the site). */
  hintHtml: string;
  linkHref: string;
  linkText: string;
}) {
  return (
    <div className="fixed-width">
      <div id="page-contents">
        <div className="form-wrap">
          <h1>
            <i className="icon-done"></i>{" "}
            {title}
          </h1>
          <div className="hint top" dangerouslySetInnerHTML={{ __html: hintHtml }} />
          <Link className="right" href={linkHref} type="button">
            {linkText}
          </Link>
        </div>
      </div>
    </div>
  );
}
