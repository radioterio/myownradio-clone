// Port of the legacy $localize service (mor.tools.stats.ang.js) and htmlEscape
// (functions.js). Semantics preserved exactly: %placeholder% interpolation with
// dot-path lookup, plural objects with numeric / "*suffix" / "other" keys, and
// the quirky htmlEscape that maps quotes but only replaces [&<>].

import catalog from "./en_US.json";

const locale: Record<string, unknown> = catalog as Record<string, unknown>;

export function htmlEscape(source: unknown): string {
  if (source === undefined || source === null) return "";
  const tagsToReplace: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&#034;",
    "'": "&#039;",
  };
  return String(source).replace(/[&<>]/g, (tag) => tagsToReplace[tag] ?? tag);
}

type Context = unknown;

function grabObject(obj: Context, path: string, def: unknown): unknown {
  if (path.length === 0) return def;
  const keys = path.split(".");
  let accumulator: unknown = obj;
  for (const key of keys) {
    if (typeof accumulator !== "object" || accumulator === null) return "";
    accumulator = (accumulator as Record<string, unknown>)[key];
  }
  return accumulator;
}

function analyze(input: unknown, context: Context, count?: unknown): unknown {
  if (Array.isArray(input)) {
    return input.map((item) => analyze(item, context, count));
  }
  if (typeof input === "object" && input !== null) {
    const obj: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      obj[key] = analyze(value, context, count);
    }
    return obj;
  }
  if (typeof input === "string") {
    return input.replace(/(%[a-z0-9\\_.]*%)/g, (match) => {
      const key = match.substring(1, match.length - 1);
      return htmlEscape(grabObject(context, key, count));
    });
  }
  if (typeof input === "number") return input;
  return "FR_UNKNOWN_OBJECT";
}

function pluralizeValue(when: unknown, count: number, context: Context, offset = 0): unknown {
  if (typeof when !== "object" || when === null) {
    throw new Error("'when' must be an object!");
  }
  for (const [key, value] of Object.entries(when)) {
    if (count === parseInt(key, 10)) {
      return analyze(value, context, count - offset);
    }
    if (key.startsWith("*") && String(count).endsWith(key.slice(1))) {
      return analyze(value, context, count - offset);
    }
    if (key === "other") {
      return analyze(value, context, count - offset);
    }
  }
  return "";
}

/** tr(key, args) — may return a string, array, or object (mirrors legacy). */
export function tr(key: string, args?: Context): unknown {
  return analyze(locale[key], args, undefined);
}

/** String-asserting tr for TS ergonomics — returns "" for non-strings. */
export function trs(key: string, args?: Context): string {
  const value = tr(key, args);
  return typeof value === "string" ? value : "";
}

/** pl(key, count, args, offset) — plural selection over the catalog object. */
export function pl(key: string, count: number, args?: Context, offset?: number): unknown {
  return pluralizeValue(locale[key], count, args, offset);
}

export function pls(key: string, count: number, args?: Context, offset?: number): string {
  const value = pl(key, count, args, offset);
  return typeof value === "string" ? value : "";
}
