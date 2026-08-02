"use client";

// The catalog tab strip (catalog/right-menu.html): New | Recent | Popular,
// plus My stations | My bookmarks when authorized.

import { T } from "@/lib/i18n/T";
import { ActiveLink } from "@/components/ui/ActiveLink";
import { useAccount } from "@/components/shell/AccountProvider";

export function CatalogTabs() {
  const account = useAccount();

  return (
    <div className="page-sub-title right">
      <ActiveLink href="/new/" activeTab="^\/new\/">
        <T k="FR_CATALOG_NEW_STATIONS" />
      </ActiveLink>{" "}
      |{" "}
      <ActiveLink href="/recent/" activeTab="^\/recent\/">
        <T k="FR_CATALOG_RECENT_STATIONS" />
      </ActiveLink>{" "}
      |{" "}
      <ActiveLink href="/streams/" activeTab="^\/streams\/">
        <T k="FR_CATALOG_POPULAR_STATIONS" />
      </ActiveLink>
      {account.authorized ? (
        <span>
          {" "}
          |{" "}
          <ActiveLink href="/my/" activeTab="^\/my\/">
            <T k="FR_CATALOG_MY_STATIONS" />
          </ActiveLink>{" "}
          |{" "}
          <ActiveLink href="/bookmarks/" activeTab="^\/bookmarks\/">
            <T k="FR_CATALOG_MY_BOOKMARKS" />
          </ActiveLink>
        </span>
      ) : null}
    </div>
  );
}
