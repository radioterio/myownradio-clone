import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-shared";

Sentry.init(sentryOptions);
