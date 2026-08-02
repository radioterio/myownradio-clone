// Port of the legacy Angular interceptor (public/js/modules/angular-post-fix.js):
// every POST body is application/x-www-form-urlencoded with PHP bracket notation
// for nested values — arrays as name[0]=x, objects as name[sub]=x. The PHP
// handlers (e.g. POST /api/v2/self/options) depend on this exact encoding.

type FormValue = unknown;

export function phpFormEncode(obj: Record<string, FormValue>): string {
  const parts: string[] = [];

  const walk = (name: string, value: FormValue): void => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((sub, i) => walk(`${name}[${i}]`, sub));
    } else if (typeof value === "object") {
      for (const [sub, subValue] of Object.entries(value as Record<string, FormValue>)) {
        walk(`${name}[${sub}]`, subValue);
      }
    } else {
      parts.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`);
    }
  };

  for (const [name, value] of Object.entries(obj)) walk(name, value);
  return parts.join("&");
}
