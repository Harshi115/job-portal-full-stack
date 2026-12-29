import 'dotenv/config';
import * as Sentry from '@sentry/node';

// Monitoring is optional. Never start a profiler on every serverless invocation.
if (process.env.SENTRY_DSN) {
    Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1 });
}
