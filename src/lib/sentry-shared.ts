// Shared Sentry init options for all three runtimes (client / node / edge).
// The DSN is intentionally in-repo: it is a public ingest key (it ships in the
// client bundle either way) and carries no read access to the project.
export const sentryOptions = {
  dsn: "https://bfd89f1efe258ad0997f5a04b7b98803@o349913.ingest.us.sentry.io/4511847603961856",
  environment: process.env.NODE_ENV,
  // Dev runs (next dev) stay silent so local work doesn't pollute the project;
  // any production build (pnpm build && pnpm start, or the k8s pod) reports.
  enabled: process.env.NODE_ENV === "production",
  // Errors-only for now: tracing stays off until we decide on a sample rate,
  // and sourcemap upload is disabled in next.config.ts.
};
