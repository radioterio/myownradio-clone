"use client";

// Port of views/blocks/header.html (mounted by the legacy <header> directive —
// the template renders INSIDE the <header> element).

import Link from "next/link";
import { trs } from "@/lib/i18n";
import { T } from "@/lib/i18n/T";
import { morTooltip } from "@/components/ui/attrs";
import { ActiveLink } from "@/components/ui/ActiveLink";
import { useAccount } from "./AccountProvider";
import { SearchBox } from "./SearchBox";

export function Header() {
  const account = useAccount();

  return (
    <header>
      <div id="hd">
        <div className="fixed-width">
          <div id="buttons">
            {!account.authorized ? (
              <span>
                <Link href="/login" {...morTooltip(trs("FR_LOGIN_TOOLTIP"))}>
                  <T k="FR_LOGIN" />
                </Link>
                <Link href="/signup" {...morTooltip(trs("FR_SIGN_UP_TOOLTIP"))}>
                  <T k="FR_SIGN_UP" />
                </Link>
              </span>
            ) : (
              <span>
                <Link href="/profile/" {...morTooltip(trs("FR_PROFILE_TOOLTIP"))}>
                  <T k="FR_MY_PROFILE" />
                </Link>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    void account.logout();
                  }}
                  {...morTooltip(trs("FR_LOGOUT_TOOLTIP"))}
                >
                  <T k="FR_LOGOUT" />
                </a>
              </span>
            )}
          </div>
          <h2 id="logo" className="left border-box">
            <Link href="/">
              <i className="mor-logo"></i>RADIOTERIO
            </Link>
          </h2>
          <SearchBox />
          <div id="links">
            <ActiveLink
              href="/streams/"
              className="border-box"
              tooltip={trs("FR_BROWSE_POPULAR")}
              activeTab="^\/streams\/"
            >
              <T k="FR_STREAMS" />
            </ActiveLink>
            <ActiveLink
              href="/categories/"
              className="border-box"
              tooltip={trs("FR_BROWSE_CATEGORIES")}
              activeTab="^\/categories\/"
            >
              <T k="FR_CATEGORIES" />
            </ActiveLink>
          </div>
        </div>
      </div>
    </header>
  );
}
