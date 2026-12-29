# Job Portal — Full Stack MERN Application

A responsive job portal for discovering openings, submitting applications, managing résumés and recruiting candidates.

- **Live frontend:** https://job-portal-full-stack-gute.vercel.app/
- **Portfolio demo:** https://job-portal-full-stack-gute.vercel.app/demo
- **API:** https://job-portal-full-stack-theta.vercel.app/
- **Database health:** https://job-portal-full-stack-theta.vercel.app/health

## Features

- Search, category and location filters, paginated listings and job details.
- Job seeker authentication with Clerk and a personal application history.
- PDF résumé uploads (3 MB limit), authenticated Cloudinary delivery for newly uploaded résumés.
- Recruiter registration, login, job posting, visibility management and application review.
- Separate interactive demo with fictional jobs, filters, local saved jobs and practice applications. No credentials, personal details or submissions to employers.
- Error and loading states, guarded routes, scoped recruiter mutations, and automated tests.

## Technology

React, Vite, Tailwind CSS, Node.js, Express, MongoDB/Mongoose, Clerk, Cloudinary, optional Sentry.

## Run locally

Install Node.js 22 and copy the example environment files to `.env` inside each application.

```bash
git clone https://github.com/Harshi115/job-portal-full-stack.git
cd job-portal-full-stack/server
npm ci
npm start
# In another terminal:
cd job-portal-full-stack/client
npm ci
npm run dev
```

### Configuration

| Server environment variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Complete valid MongoDB connection string, including credentials and any query options. Percent-encode special characters in passwords. |
| `MONGODB_DB_NAME` | Defaults to `job-portal`. This is passed separately rather than concatenated to the URI. |
| `JWT_SECRET` | Strong private random secret for recruiter sessions. |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Matching Clerk instance keys. |
| `CLERK_WEBHOOK_SECRET` | Signing secret for `POST /webhooks`; subscribe to user.created, user.updated, user.deleted. |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY` | Cloudinary account for uploads. Enable authenticated raw PDF delivery and check permissions. |
| `FRONTEND_ORIGIN` | Comma-separated allowed frontend origins, without trailing slashes (defaults to the existing deployed frontend and localhost:5173). |
| `SENTRY_DSN` | Optional error monitoring. |

Client env: `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_BACKEND_URL` (API origin, no trailing path). Without a Clerk key, the client displays only the standalone portfolio demo. Use matching production Clerk keys before enabling real users. Never commit credentials.

## Deploy on Vercel

The existing Git-linked Vercel projects use `client` and `server` as their root directories. Set matching environment variables in each. The backend exports Express for Vercel and runs a local port listener via `start.js`. The frontend preserves SPA routes on refresh. Merge to `main` to trigger deployments. Check `/health` before testing live applications. A 503 indicates unavailable MongoDB, not a build problem; verify valid Atlas database-user credentials, URI and network rules. Do not expose credentials or reduce database network security to fix connectivity.

For an older database, review duplicate (userId, jobId) application records before the unique compound index is created. Back up and deduplicate under administrator supervision; no records are removed by this change. Legacy résumé URLs uploaded before authenticated delivery should be migrated to restricted storage before a public production launch.

## Validate

```bash
cd server && npm ci && npm test
cd ../client && npm ci && node --test tests/*.test.js && npm run build
```

The GitHub Actions workflow runs both suites and the client production build. The demo does not communicate with the API. Production sign-in, uploading and job submission require working provider credentials and should be verified separately.

## Credits

Original tutorial UI and assets: GreatStack (greatstack.dev). Original copyright notice: Copyright @GreatStack.dev | All right reserved.

The application improvements and portfolio demo are documented above.
