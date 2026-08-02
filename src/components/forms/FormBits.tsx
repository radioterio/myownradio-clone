"use client";

// Small shared pieces of the legacy .form-wrap forms.

import type { ReactNode } from "react";

/** The .status area — renders the API message verbatim (may contain HTML). */
export function FormStatus({ html }: { html: string }) {
  return <div className="status" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A .validation block shown under a field. */
export function Validation({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return null;
  return <div className="validation">{children}</div>;
}

/** The inert Facebook button (decision: rendered pixel-identically, no-op). */
export function FacebookButton() {
  return (
    <span className="button fl_r">
      <i className="icon-facebook2"></i> Facebook
    </span>
  );
}
