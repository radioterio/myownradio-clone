"use client";

// Client-side session state, mirroring the legacy $rootScope.account: seeded
// from the server render, refetched on every client-side navigation (legacy
// called GET /api/v2/self on every route change).

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import useSWR from "swr";
import { apiFetch } from "@/lib/api/client";
import { logout as logoutAction } from "@/lib/actions/auth";
import type { Self } from "@/lib/schemas/user";

export type Account = {
  authorized: boolean;
  pending: boolean;
  user: Self["user"] | null;
  streams: Self["streams"];
  clientId: string | null;
  refreshSelf: () => void;
  logout: () => Promise<void>;
};

const AccountContext = createContext<Account | null>(null);

export function AccountProvider({
  initialSelf,
  children,
}: {
  initialSelf: Self | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data, error, isLoading, mutate } = useSWR<Self | null>(
    "/api/v2/self",
    (path: string) => apiFetch<Self>(path).catch(() => null),
    {
      fallbackData: initialSelf,
      revalidateOnFocus: false,
      revalidateOnMount: false,
    },
  );

  // Legacy refetches /self on every route change.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    void mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const self = error ? null : (data ?? null);

  const account: Account = {
    authorized: self !== null,
    pending: isLoading,
    user: self?.user ?? null,
    streams: self?.streams ?? [],
    clientId: self?.client_id ?? null,
    refreshSelf: () => void mutate(),
    logout: async () => {
      await logoutAction();
      await mutate(null, { revalidate: false });
      router.refresh(); // legacy reloads the current route after logout
    },
  };

  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount outside AccountProvider");
  return account;
}
