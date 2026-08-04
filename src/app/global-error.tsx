"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

// Replaces the root layout when it crashes, so it must render its own <html>/<body>.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="fixed-width">
          <div id="page-contents">
            <div className="page-sub-title">Something went wrong.</div>
          </div>
        </div>
      </body>
    </html>
  );
}
