# FoodBridge Nigeria

FoodBridge Nigeria is a full-stack food-rescue and redistribution platform connecting surplus-food donors with verified NGOs and food banks. The project focuses on Anambra State, Nigeria, and coordinates donations, collection volunteers, and verified impact reporting.

## Problem statement

Edible surplus food can go to waste while communities experience food insecurity. FoodBridge provides a shared workflow for publishing available food, requesting donations, coordinating collection and delivery, and recording verified redistribution impact.

## Core features

- Role-based access for Admin, Donor, NGO, and Volunteer users.
- Organization registration and Admin verification or rejection.
- Donors can publish available food donations and withdraw donations that are no longer available.
- NGOs can request available donations; donors can approve or reject requests.
- Admins and authorized donors can assign volunteers to collections.
- Assigned volunteers update pickup and delivery progress; donors complete delivered collections.
- Completed collections generate impact records. Admins verify records and can update beneficiary estimates later.
- Donors and Admins can use Smart Rescue to view ranked recommendations for eligible, verified NGOs and food banks.

## Smart Rescue Engine

Smart Rescue is a transparent, deterministic, rules-based recommendation feature. It does not use machine learning and does not automatically allocate donations.

Only verified NGOs and food banks are eligible. Recommendations use three suitability dimensions:

| Dimension | Maximum score | Basis |
|---|---:|---|
| Food category fit | 40 | Whether the organization accepts the donation category |
| Collection capacity fit | 30 | Whether stated capacity and unit can accommodate the donation |
| Location fit | 30 | City and state relationship |

The service also returns an urgency label based on the applicable collection deadline and/or expiry date. Quantity comparisons are made only when units are compatible. Location scoring uses city and state information, not claimed GPS distance. Donors retain control and make approval decisions through the normal request workflow.

## Technology stack

- Frontend: React 18, TypeScript, Vite 6, Tailwind CSS, React Router
- Backend: NestJS 10, TypeScript
- Database: PostgreSQL hosted on Supabase
- ORM and migrations: Prisma 6
- Authentication: JWT
- Testing: Jest and Supertest

## Repository structure

```text
foodbridge-nigeria/
├── apps/
│   ├── api/        # NestJS API, Prisma schema, migrations and seed
│   └── web/        # React frontend
├── docs/
│   ├── 24-HOUR-CHECKLIST.md
│   ├── API-QUICK-REFERENCE.md
│   ├── ARCHITECTURE.md
│   └── REQUIREMENTS.md
├── package.json
└── README.md
```

## Prerequisites

- Node.js 20 LTS or newer
- npm 10 or newer
- PostgreSQL database (the project is configured for Supabase PostgreSQL)

## Local setup

Run commands from the repository root.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the API

Create `apps/api/.env` using `apps/api/.env.example` as a guide:

```env
DATABASE_URL="your-supabase-pooled-or-connection-url"
DIRECT_URL="your-supabase-direct-connection-url"
JWT_SECRET="a-long-random-secret-of-at-least-32-characters"
JWT_EXPIRES_IN="1d"
PORT=4000
FRONTEND_URL="http://localhost:5173"
```

Use the connection strings and SSL requirements shown in your Supabase dashboard. Keep credentials private. Do not commit `.env` files.

### 3. Configure the frontend

Create `apps/web/.env.local`:

```env
VITE_API_URL=http://localhost:4000/api/v1
```

### 4. Generate Prisma Client and apply development migrations

```bash
npm run db:generate
npm run db:migrate -- --name init
```

If the database already has the project's migrations applied, generate the client and use the appropriate migration state rather than creating a duplicate initial migration.

### 5. Seed development data

```bash
npm run db:seed
```

The development seed creates sample Admin, Donor, and NGO accounts, organizations, and donation data. Current development-only accounts:

| Account | Role |
|---|---|
| `admin@foodbridge.local` | ADMIN |
| `donor@foodbridge.local` | DONOR |
| `ngo@foodbridge.local` | NGO |

The seeded password is `FoodBridge123!`. Change or remove these accounts before public deployment. Never use seeded credentials in production.

### 6. Start the application

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- API base URL: `http://localhost:4000/api/v1`

### 7. Build for production

```bash
npm run build
```

This runs the NestJS API build and the frontend TypeScript/Vite production build.

## Main application workflow

1. Users sign in according to their role.
2. Organizations register; Admin reviews pending organizations and verifies or rejects them.
3. Donors publish food donations.
4. Verified NGOs browse eligible available donations and submit requests.
5. Donors review requests and approve or reject them. Approval reserves the requested quantity and creates a collection.
6. Admins or authorized donors assign an active volunteer.
7. The assigned volunteer marks the donation as picked up and delivered.
8. The donor marks the delivered collection as completed.
9. The completed collection generates an impact record.
10. Admin verifies the impact record and can later update the estimated beneficiary count.
11. Donors can use Smart Rescue to view ranked recommendations for eligible verified organizations.

## Automated testing

Run API unit tests:

```bash
npm run test --workspace @foodbridge/api -- --runInBand
```

Run API end-to-end tests:

```bash
npm run test:e2e --workspace @foodbridge/api -- --runInBand
```

The current automated tests cover Smart Rescue scoring/service logic and Smart Rescue API access controls. The latest recorded local run completed with:

- 25 unit tests passed
- 4 end-to-end tests passed
- Production build completed successfully

The E2E suite currently tests donor and Admin access to Smart Rescue recommendations, rejects unauthenticated access, and rejects NGO access. These results do not represent automated coverage of every application workflow.

The main donation-to-impact workflow and key role permissions have also been manually exercised in the local application. Keep screenshots and test notes as separate capstone evidence.

## Documentation

- `docs/ARCHITECTURE.md` — system architecture
- `docs/API-QUICK-REFERENCE.md` — API quick reference
- `docs/REQUIREMENTS.md` — project requirements
- `docs/24-HOUR-CHECKLIST.md` — project checklist
- `DEPLOYMENT.md` — production deployment guidance

## Production and operational considerations

FoodBridge is an academic MVP, not a certified food-safety or logistics system. Before public or operational use:

- Review food-safety handling, expiry, transport, and regulatory procedures with qualified local partners.
- Rotate development credentials and use strong production secrets.
- Configure and test database backups and restore procedures.
- Review organization-document upload and access controls before enabling private document storage.
- Add or review audit logging, rate limiting, security headers, request logging, and monitoring.
- Review cancellation, withdrawal, reservation-release, and collection status policies.
- Decide whether notifications are required and implement/test the chosen delivery provider.
- Test the deployed application using production-like accounts and data.

## Project links

- GitHub repository: https://github.com/Tonio3779/foodbridge-nigeria
- Live frontend: Add the deployed frontend URL after deployment.
- Live API: Add the deployed API URL after deployment.