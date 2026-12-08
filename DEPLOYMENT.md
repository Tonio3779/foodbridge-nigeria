# FoodBridge Nigeria — Deployment Guide

This document records the deployment configuration, deployment steps, production URLs, and issues resolved during the deployment of FoodBridge Nigeria.

## 1. Production URLs

- **Frontend (Vercel):** https://foodbridge-nigeria.vercel.app
- **Backend (Render):** https://foodbridge-nigeria.onrender.com
- **Backend API (Render):** https://foodbridge-nigeria.onrender.com/api/v1
- **GitHub Repository:** https://github.com/Tonio3779/foodbridge-nigeria
- **Database:** Supabase PostgreSQL (FoodBridge project)

The backend is hosted on Render's free tier. The service may spin down after inactivity, and the first request after an idle period may experience a cold-start delay.

## 2. Deployment Architecture

| Component      | Platform | Purpose                          |
| -------------- | -------- | -------------------------------- |
| React Frontend | Vercel   | Hosts the client application     |
| NestJS API     | Render   | Hosts the REST API               |
| PostgreSQL     | Supabase | Managed application database     |
| Source Control | GitHub   | Repository and deployment source |

The frontend communicates with the backend through the `VITE_API_URL` environment variable.

## 3. Backend Deployment — Render

The NestJS backend is deployed on Render using the GitHub repository.

**Production API URL:**

`https://foodbridge-nigeria.onrender.com/api/v1`

The following environment variables are configured in the Render service dashboard:

- `DATABASE_URL` — Supabase database connection string.
- `DIRECT_URL` — Supabase direct database connection string.
- `JWT_SECRET` — Unique production JWT secret.
- `FRONTEND_URL` — `https://foodbridge-nigeria.vercel.app`

The database values and JWT secret must be configured privately in Render. They should never be committed to GitHub.

**Render Build Command:**

`npm install && npm run db:generate --workspace @foodbridge/api && npm run build --workspace @foodbridge/api`

**Render Start Command:**

`npm run db:deploy --workspace @foodbridge/api && npm run start --workspace @foodbridge/api`

The build command installs dependencies, generates the Prisma client for the API workspace, and builds the NestJS application. The start command applies pending Prisma migrations before starting the API.

After configuring the service, the `main` branch is deployed and the build and runtime logs are checked for successful compilation, migration execution, and database connectivity.

## 4. Frontend Deployment — Vercel

The React frontend is deployed on Vercel from the web application directory in the monorepo.

The following environment variable is configured in Vercel:

`VITE_API_URL=https://foodbridge-nigeria.onrender.com/api/v1`

The Vercel project uses these deployment settings:

- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

After deployment, the frontend is tested to confirm that it can communicate with the production API.

### Client-Side Routing Configuration

The frontend uses client-side routes, including `/login`.

Initially, opening a nested route directly returned a Vercel 404 error.

This was resolved by adding `apps/web/vercel.json` with a rewrite configuration that sends application routes to the frontend entry point.

The direct login route was subsequently tested successfully:

`https://foodbridge-nigeria.vercel.app/login`

## 5. Database Deployment — Supabase

A separate Supabase PostgreSQL project was created for FoodBridge Nigeria.

This database is separate from the Library Management System database.

The API uses the FoodBridge database connection details through its environment variables. Prisma migrations are applied to prepare the database schema.

Database credentials and service secrets are stored privately and are not included in the repository.

## 6. Deployment Issues Resolved

### Issue 1: NestJS Build Output Configuration

The API build initially experienced an output-path issue involving the expected `dist/main` entry point.

The issue was resolved by correcting `apps/api/tsconfig.build.json`.

The configuration was updated to:

- Compile application source files from `src`.
- Output compiled files into `dist`.
- Disable incremental build output for the deployment build.
- Exclude tests and non-runtime directories.

The API subsequently built successfully.

### Issue 2: Vercel Nested-Route 404

Opening `/login` directly initially returned a Vercel 404 error.

This happened because the deployment did not route the request back to the client-side application.

The issue was resolved by adding `apps/web/vercel.json` with a catch-all rewrite configuration.

Direct navigation to the login route was tested successfully after redeployment.

### Issue 3: Render Free-Tier Cold Starts

The backend uses Render's free tier.

After a period of inactivity, the service may spin down. The first request after inactivity may take longer while the service starts.

This is a hosting-tier limitation rather than a failure of the application workflow.

## 7. Build and Test Verification

The following checks passed during release verification:

- Monorepo production build: `npm run build`.
- Backend unit tests: 25 passed.
- Backend E2E tests: 4 passed.
- Total automated tests: 29 passed.

The automated E2E tests currently verify Smart Rescue access control, including authorized donor and administrator access and rejection of unauthenticated or unauthorized requests.

The broader donation-to-impact workflow was additionally tested manually in production.

## 8. Production Regression Testing

The following production workflow was manually exercised successfully:

1. Administrator, donor, and NGO login.
2. Donor creates a donation.
3. NGO views the donation and submits a request.
4. Donor reviews and approves the request.
5. Administrator assigns a volunteer.
6. Volunteer marks the collection as picked up.
7. Volunteer marks the collection as delivered.
8. Donor marks the collection as completed.
9. Administrator verifies the generated impact record.
10. Smart Rescue recommendations and scoring details load.
11. Administrator updates the beneficiary estimate on a verified impact record.

These results represent manual production regression testing. They are not a claim that every step above is covered by automated E2E tests.

## 9. Security and Release Checklist

Before public or real-world operational use:

- [ ] Rotate temporary or seeded production account passwords.
- [ ] Confirm that no `.env` files or credentials are committed to Git.
- [ ] Confirm that production secrets are stored only in hosting provider environment settings.
- [ ] Confirm that the frontend and backend URLs are current.
- [ ] Review application logs and database access permissions.
- [ ] Add current application screenshots to `docs/screenshots/`.
- [ ] Re-run the build and test commands after material changes.

## 10. Deployment Outcome

The frontend and backend are deployed successfully.

Production login routes work, and the main donor-to-NGO-to-volunteer-to-impact workflow was manually regression-tested.

Smart Rescue recommendations were also confirmed to work in production.

Remaining improvements include expanding automated E2E coverage across the complete role workflows, adding application screenshots to the repository, and completing the final capstone submission documentation.
