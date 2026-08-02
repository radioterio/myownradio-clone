"use client";

// The catalog tab strip (catalog/right-menu.html): New | Recent | Popular,
// plus My stations | My bookmarks when authorized.

import { ActiveLink } from "@/components/ui/ActiveLink";
import { useAccount } from "@/components/shell/AccountProvider";

export function CatalogTabs() {
  const account = useAccount();

  return (
    <div className="page-sub-title right">
      <ActiveLink href="/new/" activeTab="^\/new\/">
        New
      </ActiveLink>{" "}
      |{" "}
      <ActiveLink href="/recent/" activeTab="^\/recent\/">
        Recent
      </ActiveLink>{" "}
      |{" "}
      <ActiveLink href="/streams/" activeTab="^\/streams\/">
        Popular
      </ActiveLink>
      {account.authorized ? (
        <span>
          {" "}
          |{" "}
          <ActiveLink href="/my/" activeTab="^\/my\/">
            My Stations
          </ActiveLink>{" "}
          |{" "}
          <ActiveLink href="/bookmarks/" activeTab="^\/bookmarks\/">
            My Bookmarks
          </ActiveLink>
        </span>
      ) : null}
    </div>
  );
}
