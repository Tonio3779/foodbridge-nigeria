# FoodBridge Nigeria — System Architecture

## Architecture style
Three-tier architecture with a modular monolith backend.

## Stack
- Frontend: React 18, TypeScript, Vite, Tailwind CSS, React Router.
- Backend: NestJS 10, TypeScript, REST API.
- Persistence: PostgreSQL hosted by Supabase.
- ORM: Prisma 6.
- Auth: bcrypt password hashing and signed JWT bearer tokens.
- Validation: class-validator and NestJS ValidationPipe.
- Deployment target: Vercel (web), Render (API), Supabase (database/storage).

## Request flow
Browser → React SPA → HTTPS JSON REST API → JWT authentication → role/business authorization → NestJS module/service → Prisma → PostgreSQL.

## Backend modules
Auth, Users (model and auth/me endpoint), Organizations, Donations, Donation Requests, Collections, Volunteers (assignment model and service), Impact, Prisma/common.

## Data model
User, Organization, OrganizationMember, FoodDonation, DonationRequest, Collection, VolunteerAssignment, Notification, ImpactRecord, AuditLog.

## Security
- Passwords hashed with bcrypt cost 12.
- JWT secret supplied through environment variables.
- Role and membership checks in API services/guards.
- Global DTO validation with whitelist and forbidNonWhitelisted.
- Private verification document storage should be connected before production.
- Never commit .env files.

## Important integration caveats
- Configure Supabase DATABASE_URL and DIRECT_URL in apps/api/.env.
- Configure a strong JWT_SECRET and FRONTEND_URL.
- File upload, outbound email/SMS and push notification providers are not configured in this MVP.
- ImpactRecord creation/verification workflow should be completed before treating impact totals as production-grade.
- Add rate limiting, security headers, audit-log writes, automated tests, and production backups before public launch.
