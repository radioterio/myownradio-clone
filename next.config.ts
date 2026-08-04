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
  // No sourcemap upload / release creation for now — errors will show minified
  // frames until we wire an auth token into CI.
  sourcemaps: { disable: true },
  release: { create: false },
  // The build plugin still warns about the missing auth token even with the
  // two options above; drop `silent` when sourcemap upload gets enabled.
  silent: true,
  telemetry: false,
  // Strip SDK debug-logger code from the bundles.
  webpack: { treeshake: { removeDebugLogging: true } },
});
