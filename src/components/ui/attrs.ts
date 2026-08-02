// Helper for legacy hyphenated attributes that React's TS types don't know.
export function morTooltip(text: string): Record<string, string> {
  return { "mor-tooltip": text };
}

export function morTooltipUrl(url: string): Record<string, string> {
  return { "mor-tooltip-url": url };
}

/** The [fadein] marker attribute (CSS sets opacity:0; JS animates to 1 on load). */
export function fadein(): Record<string, string> {
  return { fadein: "" };
}
