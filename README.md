# FoodBridge Nigeria

FoodBridge Nigeria is a food-rescue and redistribution platform designed to help donors, verified NGOs, food banks, and volunteers coordinate surplus-food donations and track their community impact. The pilot focus is Anambra State, Nigeria.

## Live Application

- **Frontend:** https://foodbridge-nigeria.vercel.app
- **Backend (Render):** https://foodbridge-nigeria.onrender.com
- **Backend API:** https://foodbridge-nigeria.onrender.com/api/v1
- **GitHub Repository:** https://github.com/Tonio3779/foodbridge-nigeria

> The backend is hosted on Render's free tier. After a period of inactivity, the service may spin down. The first request after inactivity may take longer while it starts.

## Key Features

- Role-based authentication for administrators, donors, and NGOs.
- Donation creation and browsing.
- NGO requests for available donations.
- Donor review and approval of donation requests.
- Collection coordination and volunteer assignment.
- Collection status updates.
- Impact records created after completed collections.
- Administrator verification of impact records.
- Verified impact summaries for redistributed food quantities and estimated beneficiaries.
- Smart Rescue Recommendations to help donors compare eligible organizations for a donation.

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

- Create food donations.
- View incoming requests.
- Review and approve donation requests.
- Confirm collection completion.

### NGO / Food Bank

- Maintain organization profile information.
- View available donations.
- Submit donation requests.
- Specify preferred food categories and collection capacity.

### Volunteer

- Carry out assigned collections.
- Update pickup and delivery statuses.

### Administrator

- Manage organizations.
- Verify organizations.
- Assign volunteers.
- Verify impact records.
- Update beneficiary estimates on verified impact records.

## Main Application Workflow

1. A donor creates a food donation.
2. An NGO or food bank views the donation and submits a request.
3. The donor reviews and approves the request.
4. An administrator assigns a volunteer.
5. The volunteer marks the collection as picked up.
6. The volunteer marks the collection as delivered.
7. The donor marks the collection as completed.
8. The system creates a pending impact record.
9. An administrator verifies the impact record and records the estimated beneficiary count.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS.
- **Backend:** NestJS, TypeScript.
- **Database:** PostgreSQL (Supabase).
- **ORM:** Prisma.
- **Deployment:** Vercel (frontend), Render (backend).
- **Testing:** Jest and Supertest.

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
npm run prisma:generate --workspace @foodbridge/api
```

Apply the database migrations using the Prisma configuration and migration files in `apps/api/prisma`.

### 4. Start the Application

```bash
npm run dev
```

Local application addresses:

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/v1

## Testing

### Backend Unit Tests

```bash
npm run test --workspace @foodbridge/api -- --runInBand
```

### Backend End-to-End Tests

```bash
npm run test:e2e --workspace @foodbridge/api -- --runInBand
```

### Production Build

```bash
npm run build
```

### Test Results

At the time of this documentation update:

- Backend unit tests: **25 passed**.
- Backend E2E tests: **4 passed**.
- Total automated tests: **29 passed**.
- Production build completed successfully.

A manual production regression was also completed for the main donor, NGO, volunteer, and administrator workflow. This included donation creation, request approval, volunteer assignment, collection completion, impact verification, beneficiary-estimate updates, and Smart Rescue recommendations.

The automated E2E suite currently focuses on Smart Rescue authorization and access control. The broader donation-to-impact workflow was tested manually in the deployed application and should not be described as fully automated E2E coverage.

## Screenshots

Add current application screenshots to `docs/screenshots/`.

Suggested screenshots:

| Filename              | Screenshot                      |
| --------------------- | ------------------------------- |
| `login.png`           | Login page                      |
| `donor-dashboard.png` | Donor dashboard                 |
| `donations.png`       | Donations page                  |
| `smart-rescue.png`    | Smart Rescue recommendations    |
| `collections.png`     | Collection workflow             |
| `impact.png`          | Impact verification and summary |

Example Markdown image reference:

```markdown
![Smart Rescue recommendations](docs/screenshots/smart-rescue.png)
```

The screenshot files must be added to the repository before these images can display.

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

The deployed MVP supports the core donation, request, collection, and impact-verification workflow, together with the Smart Rescue recommendation feature.

The application has been deployed and manually tested in production. Automated test coverage is meaningful but does not yet cover every end-to-end role workflow.
