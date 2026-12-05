# FoodBridge Nigeria

A full-stack MVP for connecting surplus food donors with verified NGOs and food banks in Anambra State.

## Stack
React + TypeScript + Tailwind CSS · NestJS · Prisma · PostgreSQL (Supabase)

## Prerequisites
- Node.js 20 LTS or newer
- npm 10 or newer
- A Supabase PostgreSQL project

## 1. Install dependencies
From the repository root:

```bash
npm install
```

## 2. Configure the API
Create `apps/api/.env` using `apps/api/.env.example` as a guide:

```env
DATABASE_URL="your-supabase-pooled-or-connection-url"
DIRECT_URL="your-supabase-direct-connection-url"
JWT_SECRET="a-long-random-secret-of-at-least-32-characters"
JWT_EXPIRES_IN="1d"
PORT=4000
FRONTEND_URL="http://localhost:5173"
```

Use the connection strings and SSL requirements shown in your Supabase dashboard. Keep credentials private.

## 3. Configure the frontend
Create `apps/web/.env.local`:

```env
VITE_API_URL=http://localhost:4000/api/v1
```

## 4. Generate Prisma client and migrate

```bash
npm run db:generate
npm run db:migrate -- --name init
```

If the workspace script argument forwarding differs in your shell, run:

```bash
cd apps/api
npx prisma migrate dev --name init
cd ../..
```

## 5. Seed development accounts

```bash
npm run db:seed
```

Development-only seed accounts (all use `FoodBridge123!`):
- admin@foodbridge.local — ADMIN
- donor@foodbridge.local — DONOR
- ngo@foodbridge.local — NGO

Change/remove these accounts before deploying. The seed creates a verified sample NGO, donor organization and sample rice donation.

## 6. Run locally

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000/api/v1

## 7. Build

```bash
npm run build
```

## Current MVP workflow
1. Sign in with a seeded account.
2. Admin can verify pending organizations.
3. Donor creates a donation organization and publishes food.
4. NGO registers an organization; admin verifies it.
5. Verified NGO submits a donation request.
6. Donor approves/rejects; approval creates a collection and reserves quantity.
7. Collection can be progressed by authorized participants/assigned volunteers.
8. Impact summary shows verified impact records.

## Important notes before production
This is an accelerated MVP starter, not a certified food-safety or production logistics system. Before public launch:
- Complete end-to-end tests for every role and workflow.
- Implement and verify impact-record creation and admin verification.
- Add private file upload integration and review document access rules.
- Add in-app notification creation for all workflow events and a delivery provider if required.
- Add audit log writes, rate limiting, security headers, request logging and backup/restore testing.
- Review cancellation/release handling and collection status policies.
- Review all food safety and regulatory procedures with qualified local partners.
- Rotate seeded credentials and use production secrets.
