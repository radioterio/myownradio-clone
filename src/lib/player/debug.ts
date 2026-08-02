// Minimal stand-in for the `debug` package used by the legacy player sources.
// Enable by setting localStorage.MOR_DEBUG = "1".

export type Debugger = ((...args: unknown[]) => void) & { extend: (ns: string) => Debugger };

export function makeDebug(namespace: string): Debugger {
  const enabled = () => {
    try {
      return typeof window !== "undefined" && window.localStorage.getItem("MOR_DEBUG") === "1";
    } catch {
      return false;
    }
  };
  const fn = ((...args: unknown[]) => {
    if (enabled()) console.debug(`[${namespace}]`, ...args);
  }) as Debugger;
  fn.extend = (ns: string) => makeDebug(`${namespace}:${ns}`);
  return fn;
}
