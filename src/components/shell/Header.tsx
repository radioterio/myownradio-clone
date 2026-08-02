"use client";

// Port of views/blocks/header.html (mounted by the legacy <header> directive —
// the template renders INSIDE the <header> element).

import Link from "next/link";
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
                <Link href="/login" {...morTooltip("Log in to the service")}>
                  Login
                </Link>
                <Link href="/signup" {...morTooltip("Create account")}>
                  Sign Up
                </Link>
              </span>
            ) : (
              <span>
                <Link href="/profile/" {...morTooltip("Go to your profile")}>
                  My Profile
                </Link>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    void account.logout();
                  }}
                  {...morTooltip("Logout from account")}
                >
                  Logout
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
              tooltip={"Browse popular radio stations"}
              activeTab="^\/streams\/"
            >
              Stations
            </ActiveLink>
            <ActiveLink
              href="/categories/"
              className="border-box"
              tooltip={"Browse categories"}
              activeTab="^\/categories\/"
            >
              Categories
            </ActiveLink>
          </div>
        </div>
      </div>
    </header>
  );
}
