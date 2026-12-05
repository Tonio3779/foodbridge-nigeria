# FoodBridge Nigeria — 24-hour implementation checklist

## First run
- [ ] Install Node.js 20+ and npm.
- [ ] Create a Supabase PostgreSQL project.
- [ ] Copy `apps/api/.env.example` to `apps/api/.env` and add database URLs plus a strong JWT secret.
- [ ] Copy `apps/web/.env.example` to `apps/web/.env.local`.
- [ ] Run `npm install` from the repository root.
- [ ] Run `npm run db:generate`.
- [ ] Run `cd apps/api && npx prisma migrate dev --name init`.
- [ ] Run `cd apps/api && npm run db:seed`.
- [ ] Run `npm run dev` from the root.

## Demo sequence
1. Sign in as admin@foodbridge.local and verify pending organizations.
2. Sign in as a donor and create a donor organization if one is not already seeded.
3. Publish a food donation with a future collection deadline.
4. Register an NGO account, create an NGO organization, then verify it as admin.
5. Sign in as the NGO and request a quantity within the available amount.
6. Sign in as donor and approve the request. Confirm a collection is created and the available quantity is reduced.
7. Advance collection status through PICKED_UP, DELIVERED and COMPLETED.
8. As admin, verify the impact record using the API endpoint.

## Before public demo / production
- [ ] Change and rotate seed credentials.
- [ ] Add tests for auth, role boundaries, organization membership, request approval concurrency and collection transitions.
- [ ] Add an admin UI to review/verify impact records.
- [ ] Add private verification document upload and access rules.
- [ ] Add notification creation and delivery.
- [ ] Add audit log writes, rate limiting, secure headers and structured logging.
- [ ] Review data privacy, food safety, retention and local operating procedures.
- [ ] Test production build and deployment using real environment variables.
