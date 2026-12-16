# PayAssured — Smart IT Asset & Subscription Management

Internal technology management platform for tracking employees, company-owned IT assets, software subscriptions, recurring spend, and upcoming renewals. Built as a full-stack app with a React frontend and an Express API on PostgreSQL.

More detail lives in [`Backend/README.md`](Backend/README.md) and [`Frontend/README.md`](Frontend/README.md).

## Features implemented

- Employee management: create, list, filter by department, update; unique employee ID and email; Active / Inactive status
- IT asset inventory: register assets, list with search/filter/sort, detail page, assign to **active** employees only, unassign
- Software subscriptions: create, list, filter, update, calendar-based renewal for **Active** subscriptions
- License utilization (including highlight below 50%) and unused-license cost used on the dashboard
- Technology dashboard: summary cards, spend by category, assets by status, 30-day renewals and warranty window (IST)

## Technology stack

| Layer | Stack |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL |
| ORM / migrations | Drizzle ORM, Drizzle Kit |

## Project structure

```
PayAssured/
├── Backend/          Express API, Drizzle schema and migrations
├── Frontend/         React + Vite UI
├── Screenshots/      UI captures
└── README.md         This file
```

## Prerequisites

- Node.js (v20 or later recommended)
- PostgreSQL
- npm

## Installation

```bash
git clone <repository-url>
cd PayAssured
```

Then set up the backend and frontend as below (or follow the folder READMEs).

## Database creation and configuration

1. Create a PostgreSQL database.
2. In `Backend/.env`, set `DATABASE_URL` (and `PORT` if you do not want `5000`). See Environment variable configuration.
3. From `Backend/`:

```bash
npm install
npm run db:migrate
```

Migrations live in `Backend/drizzle/`. Schema is defined in `Backend/src/db/schema.js`.

Tables: `employees`, `assets` (FK `assigned_employee_id` → `employees.id`), `subscriptions`.

## Sample data setup

There is no seed script yet. After the API is running, add records through the UI or REST endpoints until the dashboard has enough data to exercise filters, assignment, renewals, and utilization.

## Backend setup

```bash
cd Backend
npm install
npm run db:migrate
npm run dev
```

API: `http://localhost:5000`

## Frontend setup

```bash
cd Frontend
npm install
npm run dev
```

UI: `http://localhost:5173`

Vite proxies `/employees`, `/assets`, `/subscriptions`, and `/dashboard` to the API, so the backend should already be running.

## Environment variable configuration

`Backend/.env`:

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | API port (default `5000`) |

Do not commit real credentials.

## API endpoints

**Employees**

- `POST /employees`
- `GET /employees` — query: `department`
- `GET /employees/:employee_id`
- `PATCH /employees/:employee_id`

**IT assets**

- `POST /assets`
- `GET /assets` — query: `status`, `category`, `assigned_employee_id`, `search`, `sort_by`, `sort_order`
- `GET /assets/:id`
- `PATCH /assets/:id`
- `POST /assets/:id/assign` — body: `{ "employee_id": "EMP1" }`
- `POST /assets/:id/unassign`

**Subscriptions**

- `POST /subscriptions`
- `GET /subscriptions` — query: `status`, `billing_cycle`, `category`
- `GET /subscriptions/:id`
- `PATCH /subscriptions/:id`
- `POST /subscriptions/:id/renew`

**Dashboard**

- `GET /dashboard/summary`
- `GET /dashboard/expenses`
- `GET /dashboard/upcoming-renewals`

JSON shape: `{ "success": true|false, "message": "...", "data": ... }`.

## Screenshots

Images are in [`Screenshots/`](Screenshots/).

### Technology Management Dashboard

![Technology Management Dashboard](Screenshots/Screenshot%202026-12-16%20135559.png)

### Employee Management

![Employee Management](Screenshots/Screenshot%202026-12-16%20135626.png)

### IT Asset List

![IT Asset List](Screenshots/Screenshot%202026-12-16%20135753.png)

### Register IT Asset

![Register IT Asset](Screenshots/Screenshot%202026-12-16%20135655.png)

### Subscription List

![Subscription List](Screenshots/Screenshot%202026-12-16%20135805.png)

## Business logic

**Employees**

- Required fields: employee ID, name, email, department. Employment status is `Active` or `Inactive` (`Active` if omitted on create).
- `employee_id` and `email` must be unique.
- Department filter on the list is case-insensitive.
- Get and update use the business `employee_id` in the URL, not the numeric primary key.
- Only **Active** employees can receive new IT asset assignments.

**Assets**

- New assets are `Available` and unassigned.
- Only `Available` assets can be assigned; only **Active** employees can receive them.
- Assign sets status to `Assigned`. Unassign sets status to `Available`.
- `Under Maintenance` and `Retired` assets cannot be assigned.
- Purchase price must be greater than zero. Warranty expiry cannot be before purchase date.

**Subscriptions (INR)**

- Cost and purchased licenses must be greater than zero. Used licenses cannot exceed purchased licenses.
- Next renewal date cannot be before start date.
- Renewal (Active only) advances `next_renewal_date` by calendar months: Monthly +1, Quarterly +3, Half-Yearly +6, Yearly +12.
- Auto-renewal is informational (no payments).

**Dashboard expenses** (Active subscriptions only)

- Monthly equivalent: Monthly = cost, Quarterly = cost/3, Half-Yearly = cost/6, Yearly = cost/12
- Annual equivalent: Monthly ×12, Quarterly ×4, Half-Yearly ×2, Yearly = cost
- License utilization % = (used / purchased) × 100
- Estimated unused license monthly cost = monthly equivalent × (unused / purchased)
- 30-day windows use **Asia/Kolkata (IST)**

## Known limitations

- No login or roles yet (APIs are open on the local network).
- Express CORS is not configured; local UI uses the Vite proxy.
- No automated seed file in the repo yet.
- No automated test suite.

## Planned product upgrades

This assignment version is a working internal tool. I will keep evolving it as a product. Planned next:

1. **Authentication service** — sign-in so the API and UI are not open by default.
2. **Further upgrades as needed** — anything required to make this production-ready (for example access control, harder data validation, seed data, deployment, or operational extras I find necessary after using it).

Those items are not part of the current codebase; they are the product roadmap.
