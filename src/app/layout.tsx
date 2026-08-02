import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { getSelf } from "@/lib/api/endpoints/self";
import type { Self } from "@/lib/schemas/user";
import { AccountProvider } from "@/components/shell/AccountProvider";
import { BodyClass } from "@/components/shell/BodyClass";
import { Footer } from "@/components/shell/Footer";
import { Header } from "@/components/shell/Header";
import { MortipHost } from "@/components/shell/MortipHost";
import { PlayerBar } from "@/components/shell/PlayerBar";
import { PlayerProvider } from "@/lib/player/PlayerProvider";
import { BusyOverlay } from "@/lib/busy/busy";
import { DialogHost } from "@/lib/dialog/dialog";
import { ToastHost } from "@/lib/toast/toast";

export const metadata: Metadata = {
  title: "Radioterio - Your own web radio station",
  icons: { icon: "/images/logos/site-icon-32.png" },
  openGraph: { images: ["/images/logos/mor-logo-big.png"] },
};

// Legacy ships `width=1024, initial-scale=1.0` — fixed desktop layout.
export const viewport: Viewport = {
  width: 1024,
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = (await headers()).get("x-pathname") ?? "/";
  const selfResult = await getSelf();
  const initialSelf: Self | null = selfResult.ok ? selfResult.data : null;

  return (
    <html lang="en">
      <body className={pathname === "/" ? "image" : undefined} suppressHydrationWarning>
        <link
          rel="stylesheet"
          precedence="legacy"
          href="https://fonts.googleapis.com/css?family=Open+Sans:400,300,600&subset=latin,cyrillic"
        />
        <link rel="stylesheet" precedence="legacy" href="/css/styles/compiled/application.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/common.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/fonts.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/blocks.css" />
        <link rel="stylesheet" precedence="legacy" href="/icomoon/style.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/loadingbar.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/ngDialog.css" />
        <link rel="stylesheet" precedence="legacy" href="/css/legacy/ngDialog-theme-default.css" />

        <AccountProvider initialSelf={initialSelf}>
          <PlayerProvider>
            <BodyClass />
            <MortipHost />
            <ToastHost />
            <BusyOverlay />
            <div className="special">
              <PlayerBar />
              <Header />
              <div id="contents">
                <div id="body">{children}</div>
              </div>
              <Footer />
            </div>
            <DialogHost />
          </PlayerProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
