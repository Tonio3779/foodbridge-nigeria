# API quick reference

Base URL: `http://localhost:4000/api/v1`

All routes except registration and login require `Authorization: Bearer <accessToken>`. JSON request bodies use `Content-Type: application/json`.

## Authentication
- `POST /auth/register` — `{ "fullName": "Ada Example", "email": "ada@example.com", "password": "password123", "role": "NGO" }`
- `POST /auth/login` — `{ "email": "ada@example.com", "password": "password123" }`
- `GET /auth/me`

## Organizations
- `POST /organizations` — create an organization; fields: `name`, `type` (`DONOR`, `NGO`, `FOOD_BANK`), `address`, `city`, optional `email`, `phone`, `registrationNumber`, `documentUrl`, `state`.
- `GET /organizations/mine` — current user's organizations.
- `GET /organizations` — ADMIN only.
- `PATCH /organizations/:id/verify` — ADMIN only; `{ "status": "VERIFIED", "notes": "Reviewed" }`.

## Donations
- `POST /donations` — DONOR; requires `donorOrganizationId`, `title`, `description`, `category`, `quantity`, `unit`, `collectionDeadline`, `pickupAddress`, `city`; optional food handling fields.
- `GET /donations` — browse available donations (optional `category`, `city`, `search`, `limit` query params).
- `GET /donations/mine` — donor's listings.
- `PATCH /donations/:id/withdraw` — withdraw own listing.

## Donation requests
- `POST /donation-requests` — verified NGO; `{ "donationId": "...", "ngoOrganizationId": "...", "requestedQuantity": 12, "message": "..." }`.
- `GET /donation-requests/mine` — current user's requests (ADMIN sees all).
- `PATCH /donation-requests/:id/decision` — donor/admin; `{ "status": "APPROVED" }` or `{ "status": "REJECTED", "decisionNote": "..." }`. Approval reserves quantity transactionally and creates a collection.

## Collections
- `GET /collections` — role-scoped collection list.
- `PATCH /collections/:id/status` — `{ "status": "PICKED_UP" }`, then `DELIVERED`, then `COMPLETED`, following allowed transitions.
- `POST /collections/:id/assign` — ADMIN or donor; `{ "volunteerId": "..." }`.

## Impact
- `GET /impact/summary` — authenticated aggregate summary.
- `GET /impact/pending` — ADMIN only.
- `PATCH /impact/:id/verify` — ADMIN only; `{ "estimatedBeneficiaries": 25, "measurementNote": "Partner confirmed distribution" }`.
