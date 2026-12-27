# Job Portal — Full Stack MERN Application

A job portal where job seekers can browse openings, apply and manage their résumés, while recruiters can post jobs and review applications.

## Features

- Job seeker authentication with Clerk
- Job search and applications
- Résumé uploads through Cloudinary
- Recruiter registration, login and dashboard
- Application management for recruiters
- Error monitoring through the Sentry integration

## Tech stack

React (Vite), Node.js, Express, MongoDB, Clerk, Cloudinary, and Sentry.

## Getting started

Prerequisites: Node.js and npm, a MongoDB instance or Atlas cluster, and Clerk and Cloudinary accounts.

```bash
git clone https://github.com/Harshi115/job-portal-full-stack.git
cd job-portal-full-stack
cd server
npm ci
cd ../client
npm ci
```

### Environment variables

Create `server/.env` and `client/.env` using the respective `.env.example` files.

- `MONGODB_URI` is the MongoDB connection base URI; the current database connection code appends `/job-portal`, so do not include an existing database path or trailing slash.
- `JWT_SECRET` is a private, strong random secret for recruiter authentication.
- `CLERK_WEBHOOK_SECRET` is the signing secret for Clerk's webhook endpoint, `POST /webhooks`.
- Set the Clerk keys and Cloudinary configuration with your own project credentials.
- `VITE_BACKEND_URL` should match the backend address (http://localhost:5000 by default). Only the Clerk publishable key and the API URL belong in the frontend environment.

Never commit real environment credentials.

### Run locally

Open two terminals at the repository root.

Backend:

```bash
cd server
npm run server
```

Frontend:

```bash
cd client
npm run dev
```

Open the browser URL printed by Vite. To verify the backend is running, visit http://localhost:5000/; the API should respond with `API Working`.

### Project structure

- `client/src/components/` — shared React UI
- `client/src/pages/` — job seeker and recruiter pages
- `client/src/context/` — frontend state and API access
- `server/controllers/` — application, company and job logic
- `server/models/` — MongoDB data models
- `server/routes/` — API routes

## Deployment

Both applications include Vercel configuration. Deploy the frontend and backend with their respective environment variables, and update the frontend API URL to the deployed backend. Configure Clerk to use the deployed webhook URL.

## Contributing

Report reproducible bugs in GitHub Issues or open a pull request with a clear description and testing notes.
