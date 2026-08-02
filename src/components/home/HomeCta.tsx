"use client";

// The second CTA on the hero switches on auth state (ng-switch in home.html).
import Link from "next/link";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { morTooltip } from "@/components/ui/attrs";
import { useAccount } from "@/components/shell/AccountProvider";

export function HomeCta() {
  const account = useAccount();

  return (
    <div className="main-actions">
      <Link className="page-button" href="/streams/" {...morTooltip(trs("FR_CLICK_TO_BROWSE"))}>
        <T k="FR_BROWSE_STREAMS" />
      </Link>
      <span className="only-first-element">
        {!account.authorized ? (
          <Link className="page-button" href="/login">
            <T k="FR_LOGIN_TOOLTIP" />
          </Link>
        ) : (
          <Link className="page-button" href="/profile/">
            <T k="FR_PROFILE_TOOLTIP" />
          </Link>
        )}
      </span>
    </div>
  );
}
