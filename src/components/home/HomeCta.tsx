"use client";

// The second CTA on the hero switches on auth state (ng-switch in home.html).
import Link from "next/link";
import { morTooltip } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";

export function HomeCta() {
  const account = useAccount();

  return (
    <div className="main-actions">
      <Link className="page-button" href="/streams/" {...morTooltip("Click here to browse existing radio stations")}>
        Listen to the Radio
      </Link>
      <span className="only-first-element">
        {!account.authorized ? (
          <Link className="page-button" href="/login">
            Log in to the service
          </Link>
        ) : (
          <Link className="page-button" href="/profile/">
            Go to your profile
          </Link>
        )}
      </span>
    </div>
  );
}
