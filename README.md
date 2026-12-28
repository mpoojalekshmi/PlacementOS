# PlacementOS

![React, Node.js, Express and MongoDB](docs/stack.svg)

**A placement preparation workspace for students tracking applications, practice and interviews.**

A job deadline, a coding problem due for revision and an upcoming interview can compete for the same evening. PlacementOS brings those commitments into a dashboard backed by the student’s own records.

[Client setup](client/README.md) · [Routes](server/routes) · [Data models](server/models) · [Scoring code](server/utils/dashboardUtils.js)

![PlacementOS landing page rendered from the local client build](docs/home.png)

## A study session

1. Register, sign in and record a job application with a status and deadline.
2. Add a company, keep notes on its interview rounds and collect practice questions.
3. Log a coding problem, mark it for revision and review the due list.
4. Record aptitude practice and compare accuracy across topics.
5. Schedule work in the planner. Complete a task and inspect the dashboard’s weekly activity.

The readiness indicator weights DSA at 35%, aptitude at 25%, company preparation at 25% and productivity at 15%. It summarizes the data entered in the app. It does not predict hiring outcomes.

## Architecture

```mermaid
flowchart LR
    UI[React and React Router] --> AX[Axios client]
    AX --> API[Express API]
    API --> AUTH[JWT and validation middleware]
    AUTH --> CTRL[Controllers]
    CTRL --> MODELS[Mongoose models]
    MODELS --> DB[(MongoDB)]
    CTRL --> DASH[Dashboard calculations]
```

React 19 uses Vite, Lucide and Recharts. The client sends a bearer token with authenticated requests. Express uses Helmet, rate limiting, CORS and express-validator. The server hashes passwords with bcryptjs and checks a token version against the user record. The current client stores tokens in local storage.

| Directory | Responsibility |
| --- | --- |
| [client/src/pages](client/src/pages) | Landing page, sign-in, dashboard and tracker views |
| [client/src/services](client/src/services) | Requests grouped by feature |
| [server/routes](server/routes) | Endpoint paths and middleware |
| [server/controllers](server/controllers) | Queries, updates and analytics |
| [server/validators](server/validators) | Request validation |
| [server/models](server/models) | Collection schemas and indexes |

## Data model

A `User` owns `Application`, `Problem`, `AptitudeSession`, `Task` and `Company` documents through a user reference. A company embeds its rounds, questions and checklist. A problem stores revision state and the next review date.

## Local setup

Use Node.js 24, npm and a disposable MongoDB database. Install each package independently.

```sh
cd server
npm ci
```

Create an ignored `server/.env` file. Set `MONGO_URI` to your development database and `JWT_SECRET` to a unique random value of at least 32 bytes. Optional `PORT` defaults to 8080. Set `CLIENT_URL` to the allowed frontend origin if it differs from `http://localhost:5173`. Production mode requires this setting.

Run `npm run dev` in `server/`. In a second terminal from the repository root, run the following commands.

```sh
cd client
npm ci
npm run dev
```

Open [the frontend](http://localhost:5173) and check [API health](http://localhost:8080/health). The client defaults to `http://localhost:8080/api`. Only a public API base URL belongs in `VITE_API_BASE_URL`.

## API guide

Paths below are relative to `/api`. Send JSON. Protected requests require an `Authorization` header with a bearer token.

| Resource | Representative operations |
| --- | --- |
| `/auth` | POST `/register` and `/login`, GET `/me`, PATCH `/profile` and `/change-password` |
| `/applications` | Create, list, read, edit and delete applications |
| `/dsa` | GET `/stats` and `/revisions`, POST `/:id/revise` |
| `/aptitude` | GET `/stats`, `/weak-topics` and `/history` |
| `/tasks` | GET `/overdue` and `/schedule`, PATCH `/:id/complete` |
| `/companies` | Manage company records and nested rounds, questions and checklist items |
| `/dashboard` | GET the summary, `/readiness`, `/weekly-activity` and `/activities` |

## Verification and next steps

The client builds locally. Run `npm run build` and `npm run lint` in `client/`. The current lint run reports React hook and Fast Refresh issues. Neither package defines an automated test script. End-to-end database behavior remains unverified.

For a manual check, create two test accounts in a disposable database. Save a task as the first user, reload the page, then confirm the second account cannot list or update it. Compare the first account’s completed task count with its weekly activity.

**Proposed improvements** include automated ownership checks, tests for the readiness formula and a CI gate for lint and builds.
