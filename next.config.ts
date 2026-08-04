import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for Docker/prod (.next/standalone/server.js).
  output: "standalone",
  // Legacy mixes trailing-slash canonicals (/streams/ vs /signup) — middleware
  // canonicalizes with an explicit table instead of a global rule.
  skipTrailingSlashRedirect: true,
  // Double-mounted dev effects would break the MediaSource/audio singleton and
  // the legacy-parity pollers.
  reactStrictMode: false,
  // The dev badge overlaps the fixed player bar/footer during pixel checks.
  devIndicators: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
};

export default withSentryConfig(nextConfig, {
  org: "myownradio",
  project: "myownradio-clone",
  // Source maps upload only when SENTRY_AUTH_TOKEN is present at build time;
  // without it the upload step is skipped and the build still succeeds.
  silent: !process.env.CI,
  widenClientFileUpload: true,
  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
  },
});
