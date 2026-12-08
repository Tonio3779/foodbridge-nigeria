# FoodBridge Nigeria

**Connecting surplus food to communities in need.**

FoodBridge Nigeria is a food-rescue and redistribution platform designed to help food donors, verified NGOs, food banks, administrators, and volunteers coordinate surplus-food donations and track their community impact.

The project supports **United Nations Sustainable Development Goal 2: Zero Hunger**, with its pilot implementation focused on Anambra State, Nigeria.

## Live Application

- **Frontend:** https://foodbridge-nigeria.vercel.app
- **Backend (Render):** https://foodbridge-nigeria.onrender.com
- **Backend API:** https://foodbridge-nigeria.onrender.com/api/v1
- **GitHub Repository:** https://github.com/Tonio3779/foodbridge-nigeria

> The backend is hosted on Render's free tier. After a period of inactivity, the service may spin down. The first request after inactivity may take longer while it starts.

## Project Overview

FoodBridge Nigeria addresses the challenge of food waste and food insecurity by providing a digital platform where food donors can list surplus food, recipient organizations can request available donations, and volunteers can coordinate collection and delivery.

The platform provides a structured donation lifecycle, from food listing to verified impact reporting.

## Key Features

- Role-based authentication and access control.
- User registration and login.
- Donor food donation creation and management.
- Donation browsing by NGOs and food banks.
- NGO requests for available donations.
- Donor review and approval of donation requests.
- Collection coordination and volunteer assignment.
- Volunteer pickup and delivery status updates.
- Donation completion confirmation.
- Impact records generated after completed collections.
- Administrator verification of impact records.
- Verified impact summaries for redistributed food quantities and estimated beneficiaries.
- Smart Rescue Recommendations for matching donations with suitable recipient organizations.
- Light and dark mode interface.
- Password visibility toggle on authentication forms.

## Application Screenshots

The following screenshots demonstrate the application's interface and major workflows across its user roles.

### 1. Landing Page and Registration

The landing page introduces FoodBridge Nigeria and its purpose. The registration page allows users to create accounts and access the platform according to their assigned roles.

**Landing Page — Light Mode**

![FoodBridge landing page light mode](docs/screenshots/Landing%20page%20light.png)

**Landing Page — Dark Mode**

![FoodBridge landing page dark mode](docs/screenshots/Landing%20page%20dark.png)

**Account Creation**

![FoodBridge account creation](docs/screenshots/Account%20creation%20page.png)

### 2. Donor Dashboard and Donation Management

Donors can manage their food donations, review incoming requests, and monitor collection activities.

**Donor Dashboard**

![Donor dashboard](docs/screenshots/Donor-dashboard.png)

**Add a Donation**

![Donor add donation page](docs/screenshots/Donor-add_donation_page.png)

**Food Donations**

![Donor food donation page](docs/screenshots/Donor-food_donation_page.png)

**Donation Requests**

![Donor request page](docs/screenshots/Donor-request_page.png)

**Collection Management**

![Donor collection page](docs/screenshots/Donor-collection_page.png)

**Impact Reports**

![Donor impact report page](docs/screenshots/Donor-impact_report_page.png)

**Smart Rescue Recommendations**

![Donor Smart Rescue recommendations](docs/screenshots/Donor-smart_rescue.png)

### 3. NGO and Food Bank Dashboard

NGOs and food banks can view available food donations, submit requests, maintain their organization profiles, and monitor collection activities.

**NGO Dashboard**

![NGO dashboard](docs/screenshots/NGO-dashboard.png)

**Available Food Donations**

![NGO food donation page](docs/screenshots/NGO-food_donation_page.png)

**Submit Donation Requests**

![NGO request page](docs/screenshots/NGO-request_page.png)

**Collection Activities**

![NGO collection page](docs/screenshots/NGO-collection_page.png)

**Organization Profile**

![NGO organization page](docs/screenshots/NGO-organization_page.png)

**NGO Impact Reports**

![NGO impact report page](docs/screenshots/NGO-impact_report_page.png)

### 4. Administrator Dashboard and Management

The administrator oversees platform activities, manages organizations, coordinates collections, assigns volunteers, and verifies impact records.

**Admin Dashboard — Light Mode**

![Admin dashboard light mode](docs/screenshots/Admin-dashboard_light.png)

**Admin Dashboard — Dark Mode**

![Admin dashboard dark mode](docs/screenshots/Admin-dashboard_dark.png)

**Food Donation Management**

![Admin food donation page](docs/screenshots/Admin-food_donation_page.png)

**Organization Management**

![Admin organizations page](docs/screenshots/Admin-organizations_page.png)

**Donation Request Management**

![Admin request page](docs/screenshots/Admin-request_page.png)

**Collection Management**

![Admin collection page](docs/screenshots/Admin-collection_page.png)

**Volunteer Assignment**

![Admin volunteer assignment page](docs/screenshots/Admin-volunteer_assignment_page.png)

**Impact Reports — Overview**

![Admin impact report page one](docs/screenshots/Admin-impact_report_page1.png)

**Impact Reports — Verification**

![Admin impact report page two](docs/screenshots/Admin-impact_report_page2.png)

### 5. Volunteer Dashboard and Collection Workflow

Volunteers support the physical movement of donated food by carrying out assigned collections and updating collection statuses.

**Volunteer Dashboard**

![Volunteer dashboard](docs/screenshots/Volunteer-dashboard.png)

**Volunteer Collection Management**

![Volunteer collection page](docs/screenshots/Volunteer-collection_page.png)

## Smart Rescue Recommendations

Smart Rescue is a transparent, rules-based recommendation feature that helps donors identify suitable verified NGOs and food banks for available donations.

The suitability score is calculated out of 100 points:

- **Category Fit:** Up to 40 points.
- **Capacity Fit:** Up to 30 points.
- **Location Fit:** Up to 30 points.

Urgency is displayed separately as LOW, MEDIUM, or HIGH. It is not part of the suitability score.

Quantity comparisons are made only when the donation unit and organization capacity unit match. Location suitability uses available city and state information rather than GPS distance.

Smart Rescue is a deterministic, rules-based feature. It is not an AI/ML model and does not automatically allocate donations. Donors retain control over which requests to approve.

## User Roles

### Donor

- Create and manage food donations.
- View incoming requests.
- Review and approve donation requests.
- Monitor collection activities.
- Confirm collection completion.
- View impact reports.
- Access Smart Rescue recommendations.

### NGO / Food Bank

- Maintain organization profile information.
- View available food donations.
- Submit donation requests.
- Specify preferred food categories.
- Specify collection capacity.
- Monitor collection activities.
- View impact reports.

### Volunteer

- View assigned collections.
- Carry out assigned food collections.
- Update pickup status.
- Update delivery status.

### Administrator

- Manage organizations.
- Verify organizations.
- Manage platform donations and requests.
- Coordinate collections.
- Assign volunteers.
- Verify impact records.
- Update beneficiary estimates on verified impact records.

## Main Application Workflow

1. A donor creates a food donation.
2. An NGO or food bank views the available donation.
3. The NGO or food bank submits a request.
4. The donor reviews and approves the request.
5. An administrator assigns a volunteer.
6. The volunteer marks the collection as picked up.
7. The volunteer marks the collection as delivered.
8. The donor marks the collection as completed.
9. The system creates a pending impact record.
10. An administrator verifies the impact record and records the estimated beneficiary count.

### Collection Status Lifecycle

`SCHEDULED → ASSIGNED → PICKED_UP → DELIVERED → COMPLETED`

A collection may also be marked as `CANCELLED`.

## Technology Stack

| Layer               | Technology               |
| ------------------- | ------------------------ |
| Frontend            | React, TypeScript, Vite  |
| Styling             | Tailwind CSS             |
| Backend             | NestJS, TypeScript       |
| Database            | PostgreSQL (Supabase)    |
| ORM                 | Prisma                   |
| Authentication      | JWT-based authentication |
| API                 | REST API                 |
| Frontend Deployment | Vercel                   |
| Backend Deployment  | Render                   |
| Testing             | Jest and Supertest       |
| Version Control     | Git and GitHub           |

## Project Structure

```text
foodbridge-nigeria/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   ├── src/
│   │   └── test/
│   └── web/
│       ├── public/
│       └── src/
├── docs/
│   └── screenshots/
├── README.md
├── DEPLOYMENT.md
└── package.json
```

## Local Setup

### Prerequisites

- Node.js and npm.
- PostgreSQL database.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Tonio3779/foodbridge-nigeria.git
cd foodbridge-nigeria
npm install
```

### 2. Configure Environment Variables

Create `apps/api/.env` and provide your own database credentials and JWT secret:

```env
DATABASE_URL=your_database_connection_string
DIRECT_URL=your_direct_database_connection_string
JWT_SECRET=replace_with_a_long_random_secret
```

Create `apps/web/.env.local`:

```env
VITE_API_URL=http://localhost:4000/api/v1
```

Do not commit `.env` files or expose credentials publicly.

### 3. Prepare the Database

Generate the Prisma client:

```bash
npm run db:generate
```

Apply database migrations:

```bash
npm run db:migrate
```

To populate the database with the initial seed data, run:

```bash
npm run db:seed
```

### 4. Start the Application

Start both the frontend and backend from the project root:

```bash
npm run dev
```

The individual development commands are:

**Backend:**

```bash
npm run dev:api
```

**Frontend:**

```bash
npm run dev:web
```

Local application addresses:

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000/api/v1

## Testing

### Backend Unit Tests

Run the backend unit tests:

```bash
npm run test --workspace @foodbridge/api -- --runInBand
```

### Backend End-to-End Tests

Run the backend E2E tests:

```bash
npm run test:e2e --workspace @foodbridge/api -- --runInBand
```

### Production Build

Build both the backend and frontend:

```bash
npm run build
```

### Test Results

At the time of this documentation update:

- Backend unit tests: **25 passed**.
- Backend E2E tests: **4 passed**.
- Total automated tests: **29 passed**.
- Production build completed successfully.

A manual production regression was also completed for the main donor, NGO, volunteer, and administrator workflows. This included donation creation, request approval, volunteer assignment, collection completion, impact verification, beneficiary-estimate updates, and Smart Rescue recommendations.

The automated E2E suite currently focuses on Smart Rescue authorization and access control. The broader donation-to-impact workflow was tested manually in the deployed application and should not be described as fully automated E2E coverage.

## Deployment

FoodBridge Nigeria uses:

- **Vercel** for frontend hosting.
- **Render** for backend hosting.
- **Supabase PostgreSQL** for the production database.

The frontend communicates with the deployed backend through the configured API base URL.

For deployment configuration, environment variables, deployment commands, and issues resolved, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Project Limitations

- The pilot is focused on Anambra State.
- Location suitability uses city and state information.
- Smart Rescue provides recommendations only; it does not automatically allocate donations.
- The platform coordinates food redistribution but does not independently certify food safety.
- Donors and recipient organizations remain responsible for applicable food handling and safety requirements.
- Automated E2E coverage can be expanded to cover the complete workflow across all roles.

## Security Note

Do not publish production passwords, database connection strings, JWT secrets, or other credentials in this repository or in screenshots.

Rotate temporary or seeded production credentials before public launch and use secure account provisioning for real users.

## Project Status

FoodBridge Nigeria is a deployed MVP supporting the core donation, request, collection, and impact-verification workflow, together with the Smart Rescue recommendation feature.

The application has been deployed and manually tested in production. Automated test coverage is meaningful but does not yet cover every end-to-end role workflow.

## Project Objective

FoodBridge Nigeria contributes to **United Nations Sustainable Development Goal 2: Zero Hunger** by providing a digital coordination platform that connects surplus food donors with organizations serving communities in need.

The project demonstrates how technology can support food redistribution, reduce avoidable food waste, improve donation coordination, and make community impact more measurable.
