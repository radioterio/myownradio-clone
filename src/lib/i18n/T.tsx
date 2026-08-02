import { pl, tr } from "./index";

// Legacy <translate> / <pluralize> element directives injected localized HTML
// into custom elements. The clone renders standard <span>s with .translate /
// .pluralize classes instead (React warns on unknown elements; the vendored
// CSS `translate` element selector is patched to `.translate`). Content may
// contain markup, so it goes through dangerouslySetInnerHTML exactly like the
// legacy `element.html(...)` did.

type Filter = "uppercase" | undefined;

function applyFilter(value: string, filter: Filter): string {
  return filter === "uppercase" ? value.toUpperCase() : value;
}

function classes(base: string, extra?: string): string {
  return extra ? `${base} ${extra}` : base;
}

export function T({
  k,
  args,
  filter,
  className,
}: {
  k: string;
  args?: unknown;
  filter?: Filter;
  className?: string;
}) {
  const value = tr(k, args);
  const html = applyFilter(typeof value === "string" ? value : "", filter);
  return (
    <span
      className={classes("translate", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function Pl({
  k,
  count,
  args,
  offset,
  className,
}: {
  k: string;
  count: number;
  args?: unknown;
  offset?: number;
  className?: string;
}) {
  const value = pl(k, count, args, offset);
  const html = typeof value === "string" ? value : "";
  return (
    <span
      className={classes("pluralize", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
