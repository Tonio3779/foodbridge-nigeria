# FoodBridge Nigeria — Requirements (MVP)

## Mission
Connect surplus food donors with verified NGOs and food banks in Anambra State to coordinate safe food redistribution and reduce avoidable food waste.

## Primary SDG
SDG 2 — Zero Hunger. Supporting SDG 12 — Responsible Consumption and Production.

## Roles
- ADMIN: platform oversight and organization verification.
- DONOR: publish surplus food and decide requests.
- NGO: discover donations and request food after verification.
- VOLUNTEER: manage assigned collection tasks.

## MVP modules
Authentication; organizations; food donations; donation requests; collections; volunteer assignments; notifications (data model in place; delivery provider is a future integration); impact summary; administration.

## Key business rules
1. Only verified NGO / food bank organizations can request food.
2. A user can manage only organizations of which they are a member.
3. Donors can only manage their own donation listings and requests.
4. Requested quantity must be positive and cannot exceed available quantity at approval time.
5. Approval uses a database transaction and conditional quantity decrement to prevent over-allocation.
6. Only approved requests create collections.
7. Collection status transitions are validated.
8. Expired or past-deadline donations cannot be newly requested.
9. Impact totals must use verified records; estimated beneficiaries must be labeled as estimates.

## Food safety fields
Category, description, quantity and unit, storage requirements, packaging details, preparation date (where relevant), expiry date (where relevant), pickup location and collection deadline.

## MVP exclusions
Payments, direct beneficiary accounts, AI matching, predictive analytics, native mobile apps, automatic route optimization and third-party SMS/email delivery.

## Acceptance criteria
A donor can register, create an organization and list food. An admin can verify an organization. A verified NGO can browse and request food. A donor can approve/reject. Concurrent approvals cannot allocate more than available quantity. Approved requests can be collected and completed. Role restrictions are enforced server-side.
