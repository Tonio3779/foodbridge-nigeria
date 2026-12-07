# FoodBridge Nigeria — Deployment Guide

This guide describes the intended deployment of the FoodBridge monorepo using Supabase PostgreSQL, Render for the NestJS API, and Vercel for the React/Vite frontend.

Production URLs have not yet been recorded here. Add the actual URLs after deployment and successful verification. Never commit secrets, database connection strings, JWT secrets, or access tokens.

## 1. Before deployment

Confirm that the application builds locally and automated tests pass:

```bash
npm run test --workspace @foodbridge/api -- --runInBand
npm run test:e2e --workspace @foodbridge/api -- --runInBand
npm run build
```

The latest recorded local run completed with 25 unit tests and 4 E2E tests passing, and both API and frontend builds completing successfully.

Confirm that the FoodBridge Supabase project is separate from any other project database. Do not use the Library Management System database.

## 2. Supabase PostgreSQL

1. Open the Supabase project created specifically for FoodBridge Nigeria.
2. Open database connection settings.
3. Obtain the connection strings required by the application:
   - `DATABASE_URL`: pooled connection string for the deployed API runtime.
   - `DIRECT_URL`: direct connection string for Prisma migration operations, according to the Prisma configuration.
4. Preserve the SSL parameters required by Supabase.
5. Keep both values private.

## 3. Deploy the API to Render

Create a new Render Web Service and connect:

`https://github.com/Tonio3779/foodbridge-nigeria`

Use the repository root as the Root Directory.

| Setting | Value |
|---|---|
| Root Directory | Repository root |
| Runtime | Node |
| Build Command | `npm install && npm run db:generate --workspace @foodbridge/api && npm run build --workspace @foodbridge/api` |
| Start Command | `npm run db:deploy --workspace @foodbridge/api && npm run start --workspace @foodbridge/api` |

The start command applies committed Prisma migrations using `prisma migrate deploy` before starting the API. Do not use `prisma migrate dev` in production.

### Render environment variables

| Variable | Value |
|---|---|
| `DATABASE_URL` | FoodBridge Supabase pooled connection string |
| `DIRECT_URL` | FoodBridge Supabase direct connection string |
| `JWT_SECRET` | Unique, strong production secret of at least 32 characters |
| `JWT_EXPIRES_IN` | `1d`, unless deliberately changed |
| `FRONTEND_URL` | Exact deployed Vercel frontend origin |
| `NODE_ENV` | `production` |

Render supplies a `PORT` value to web services. The API should listen on the platform-provided port. Do not hard-code a production port unless the application configuration specifically requires it.

After deployment, record the actual Render service URL. The API base path is expected to end in `/api/v1`, for example:

`https://YOUR-RENDER-SERVICE.onrender.com/api/v1`

Replace the example host with the actual service URL.

## 4. Deploy the frontend to Vercel

Import the same GitHub repository into Vercel. Use the repository root as the project Root Directory.

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Root Directory | Repository root |
| Install Command | `npm install` |
| Build Command | `npm run build --workspace @foodbridge/web` |
| Output Directory | `apps/web/dist` |

Add this Vercel environment variable:

| Variable | Value |
|---|---|
| `VITE_API_URL` | Actual Render API URL, including `/api/v1` |

For example:

`https://YOUR-RENDER-SERVICE.onrender.com/api/v1`

`VITE_API_URL` is compiled into the frontend at build time. Redeploy the frontend after changing it.

After deployment, record the actual Vercel frontend origin, for example `https://your-project.vercel.app`.

## 5. Configure production CORS

Return to Render and set:

`FRONTEND_URL=https://YOUR-VERCEL-PROJECT.vercel.app`

Use the exact frontend origin without an API path. If the API configuration supports multiple origins, configure only the trusted origins required by the project.

Redeploy or restart the API after changing the environment variable.

## 6. Production database migrations

The Render start command runs:

```bash
npm run db:deploy --workspace @foodbridge/api
```

This applies migrations already committed to the repository. Confirm that the required migration folders are committed and that the deployed database is the FoodBridge database.

Do not run `prisma migrate dev` against production. Do not run the development seed command against production unless there is a deliberate, reviewed production seeding plan.

## 7. Post-deployment verification

Use production URLs and deliberately created test accounts. Do not expose passwords or tokens in screenshots or documentation.

### API checks

- Confirm the Render service reports a healthy/running state.
- Review Render logs for database connection, migration, startup, and CORS errors.
- Test an implemented API endpoint. A base route may return not-found if no root endpoint is defined.

### Frontend checks

- Open the Vercel URL.
- Confirm the login page loads.
- Sign in with a deliberately created production test account.
- Confirm the frontend communicates with the deployed API.

### Critical workflow checks

- Verify organization visibility and Admin verification permissions.
- Create a test donation.
- Submit an NGO request and approve it as the donor.
- Assign a volunteer and test pickup and delivery.
- Complete the collection as the donor.
- Verify the generated impact record as Admin.
- Test Smart Rescue recommendations as Donor and Admin.
- Confirm unauthenticated users and unauthorized roles are denied protected actions.

Use test records and remove or clearly archive them after verification, according to the project's data-retention plan.

## 8. Update project links

After successful deployment, update `README.md` with the actual:

- GitHub repository URL
- Vercel frontend URL
- Render API URL

Record the deployment date and deployment issues resolved for the capstone report.

## 9. Troubleshooting

### API cannot connect to PostgreSQL

- Confirm `DATABASE_URL` and `DIRECT_URL` are from the FoodBridge Supabase project.
- Confirm required SSL parameters are present.
- Confirm the deployed API has the correct environment variables.
- Check Supabase project status and Render logs.

### Frontend loads but API requests fail

- Confirm `VITE_API_URL` points to the deployed API and includes `/api/v1`.
- Confirm the API is running.
- Confirm Render's `FRONTEND_URL` matches the deployed Vercel origin.
- Rebuild and redeploy the frontend after changing `VITE_API_URL`.

### Prisma migration fails

- Confirm migration folders are committed.
- Confirm `DIRECT_URL` points to the FoodBridge database and is reachable.
- Review Render logs for the specific Prisma error.
- Do not replace `prisma migrate deploy` with `prisma migrate dev` in production.

### Frontend build output is not found

When the Vercel Root Directory is the repository root, confirm the Output Directory is `apps/web/dist`.

## 10. Security checklist

- [ ] Production `JWT_SECRET` is unique and not committed to Git.
- [ ] Production database credentials are stored only in hosting environment settings.
- [ ] Development seed accounts are not used as production accounts.
- [ ] `VITE_API_URL` points to the production API.
- [ ] API CORS allows only intended frontend origins.
- [ ] Production migrations are applied with `prisma migrate deploy`.
- [ ] No secrets, access tokens, or private client data appear in screenshots or documentation.
- [ ] Backup and restore procedures are reviewed before real operational use.