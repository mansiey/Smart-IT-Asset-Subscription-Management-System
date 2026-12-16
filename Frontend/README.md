# PayAssured UI

React + Vite frontend for the PayAssured IT asset and subscription platform.

The API contract and business rules are documented in the [root README](../README.md) and [Backend README](../Backend/README.md).

## Stack

- React 19
- Vite
- React Router
- Native `fetch` (Vite proxy in development)

## Prerequisites

- Node.js and npm
- Backend running on `http://localhost:5000`

## Setup

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Other scripts:

- `npm run build` — production build
- `npm run preview` — preview the build
- `npm run lint` — ESLint

No frontend `.env` is required for local development.

## How it talks to the API

`vite.config.js` proxies these paths to `http://localhost:5000`:

- `/employees`
- `/assets`
- `/subscriptions`
- `/dashboard`

HTML navigations to those paths stay in the SPA (`bypass` when `Accept` includes `text/html`). Keep the backend running while you use the UI.

Helpers live in `src/api/`.

## Pages

| Route | Page |
| --- | --- |
| `/` | Technology Management Dashboard |
| `/employees` | Employee create, list, department filter, update |
| `/assets` | Asset list (search, filters, sort) |
| `/assets/new` | Register asset |
| `/assets/:id` | Asset detail, status, assign / unassign |
| `/subscriptions` | Subscription list (filters, utilization highlight) |
| `/subscriptions/new` | Register subscription |
| `/subscriptions/:id` | Subscription detail, update, renew |

Layout and navigation: `src/layout/AppLayout.jsx`.

## Layout

```
Frontend/
├── index.html
├── vite.config.js
└── src/
    ├── api/
    ├── layout/
    ├── pages/
    ├── App.jsx
    └── main.jsx
```
