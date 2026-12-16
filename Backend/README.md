# PayAssured API

Express + PostgreSQL backend for employees, IT assets, subscriptions, and the technology dashboard.

See the [root README](../README.md) for product context and business rules.

## Stack

- Node.js (ES modules)
- Express 5
- PostgreSQL
- Drizzle ORM / Drizzle Kit
- `dotenv`, `pg`

## Prerequisites

- Node.js
- PostgreSQL
- npm

## Environment

Create `Backend/.env` (do not commit real secrets):

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
PORT=5000
```

`PORT` is optional (defaults to `5000`).

## Setup

```bash
cd Backend
npm install
npm run db:migrate
npm run dev
```

- `npm run dev` — `node --watch index.js`
- `npm start` — production-style start
- `npm run db:generate` — generate a new migration from `src/db/schema.js`
- `npm run db:migrate` — apply migrations in `drizzle/`

Health check: `GET http://localhost:5000/` → `{ "message": "PayAssured API is running" }`.

## Layout

```
Backend/
├── index.js
├── drizzle.config.js
├── drizzle/                 SQL migrations
└── src/
    ├── db/                  connection + schema
    ├── routes/
    ├── controllers/
    ├── services/
    ├── middlewares/
    └── utils/               ApiError, APIResponses
```

## Endpoints

All JSON responses use `{ success, message, data }`. Errors use the same shape with `success: false`.

### Employees (`/employees`)

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/employees` | Required: `employee_id`, `employee_name`, `email`, `department`. Status defaults to `Active`. |
| GET | `/employees` | `?department=` is case-insensitive |
| GET | `/employees/:employee_id` | Business key, not numeric `id` |
| PATCH | `/employees/:employee_id` | Partial update |

### Assets (`/assets`)

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/assets` | Unique `asset_code`; status forced to `Available` |
| GET | `/assets` | `status`, `category`, `assigned_employee_id`, `search`, `sort_by=purchase_price\|purchase_date`, `sort_order=asc\|desc` |
| GET | `/assets/:id` | Numeric `id` or `asset_code` |
| PATCH | `/assets/:id` | Details, notes, status |
| POST | `/assets/:id/assign` | `{ "employee_id": "EMP1" }` |
| POST | `/assets/:id/unassign` | |

Categories: Laptop, Desktop, Mobile Phone, Monitor, Networking Equipment, Accessories, Other.  
Statuses: Available, Assigned, Under Maintenance, Retired.

### Subscriptions (`/subscriptions`)

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/subscriptions` | Cost > 0, licenses > 0, used ≤ total, renewal ≥ start |
| GET | `/subscriptions` | `status`, `billing_cycle`, `category` |
| GET | `/subscriptions/:id` | Numeric id |
| PATCH | `/subscriptions/:id` | |
| POST | `/subscriptions/:id/renew` | Active only; calendar months |

Responses include `license_utilization` and `unused_licenses`.

### Dashboard (`/dashboard`)

| Method | Path |
| --- | --- |
| GET | `/dashboard/summary` |
| GET | `/dashboard/expenses` |
| GET | `/dashboard/upcoming-renewals` |

Date windows use IST (`Asia/Kolkata`). Recurring spend ignores Cancelled and Expired subscriptions.

## Testing with Requestly / curl

Point at `http://localhost:5000`. For POST/PATCH set `Content-Type: application/json`. Example create employee:

```json
{
  "employee_id": "EMP1",
  "employee_name": "Ada Sharma",
  "email": "ada@example.com",
  "department": "Engineering",
  "employment_status": "Active"
}
```
