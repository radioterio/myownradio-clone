// Discriminated results for upstream calls. Nothing in the data layer throws
// across boundaries — errors are values (CLONE.md: a response that fails
// validation is an error, not something to pass through).

export type LegacyOk<T> = {
  ok: true;
  data: T;
  /** Envelope message ("OK" on success). */
  message: string;
  /** Raw upstream Set-Cookie headers, for session mirroring by actions. */
  setCookies: string[];
};

export type LegacyErrKind = "api" | "network" | "decode" | "http";

export type LegacyErr = {
  ok: false;
  kind: LegacyErrKind;
  /**
   * For kind "api": the envelope message verbatim (localized, may contain HTML) —
   * the legacy UI renders it as-is in toasts/status areas.
   */
  message: string;
  status?: number;
  setCookies: string[];
};

export type LegacyResult<T> = LegacyOk<T> | LegacyErr;

/** Serializable result returned by Server Actions to client components. */
export type ActionResult<T = null> =
  | { ok: true; data: T; message: string }
  | { ok: false; message: string };
