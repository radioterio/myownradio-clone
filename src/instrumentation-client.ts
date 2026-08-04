import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-shared";

Sentry.init(sentryOptions);

// Lets the SDK see App Router navigations (required export since SDK v9).
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
