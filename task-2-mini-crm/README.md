# LeadFlow CRM — Client Lead Management System (Task 2)

**LeadFlow CRM** is a full-stack Client Lead Management System built for **Future Interns Full Stack Web Development Internship – Task 2**. It enables authenticated users to capture prospective customers, manage pipeline stages, log timestamped notes, schedule and complete follow-ups, and track conversion performance through a real-time analytics dashboard.

---

## Features

- **Firebase Authentication**: Email/password sign-up, login, logout, persistent session state, and protected dashboard routes.
- **Real-Time Analytics Dashboard**: Live KPI cards (*Total Leads*, *New*, *Contacted*, *Qualified*, *Converted*, *Conversion Rate*), *Leads by Status* and *Leads by Source* visual breakdowns, *Recent Leads*, and *Upcoming & Overdue Follow-ups* calculated directly from Cloud Firestore records.
- **Full Lead CRUD**: Create, inspect, edit, and delete leads (with confirmation modal) supporting Full Name, Email, Phone, Company, Status (`New`, `Contacted`, `Qualified`, `Converted`, `Lost`), Source (`Website`, `LinkedIn`, `Referral`, `Email`, `Social Media`, `Other`), Assigned User, Notes, Follow-up Date, and timestamps.
- **Search, Filtering, Sorting & Pagination**: Search across full name, email, and company; filter by status, source, and follow-up state; sort by creation date, full name, or follow-up date; and paginate cleanly.
- **Notes & Follow-up Management**: Per-lead chronological note history, follow-up scheduling, overdue/upcoming indicators, dedicated Follow-ups Queue view, and one-click completion/reopen toggles.
- **Secure Backend REST API**: Express + TypeScript API enforcing Firebase ID token verification on all protected routes, Zod request validation, per-user ownership isolation, and consistent JSON error responses.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Firebase Web SDK
- **Backend**: Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Morgan, Firebase Admin SDK
- **Database & Auth**: Firebase Authentication, Cloud Firestore
- **Testing**: Vitest, Supertest (backend API), React Testing Library & jsdom (frontend UI)

---

## Screenshots

> Screenshots are not yet captured in this repository. Once you run the app locally with your Firebase configuration, add screenshots to `task-2-mini-crm/screenshots/` and embed them here:
>
> ```markdown
> ![Dashboard Overview](./screenshots/dashboard.png)
> ![Leads Pipeline](./screenshots/leads.png)
> ![Lead Detail & Notes](./screenshots/lead-detail.png)
> ```

---

## Project Folder Structure

```text
task-2-mini-crm/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── __tests__/          # Vitest + React Testing Library specs
│   │   ├── components/         # Layout, modals, badges, charts, route guards
│   │   ├── config/             # Firebase Web SDK initialization
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── hooks/              # Debounce hook
│   │   ├── pages/              # Login, Register, Dashboard, Leads, LeadDetail, FollowUps
│   │   ├── services/           # Typed REST API client
│   │   ├── types/              # Shared TypeScript domain interfaces
│   │   └── utils/              # Date & Firebase error formatting helpers
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── __tests__/          # Vitest + Supertest API integration tests
│   │   ├── config/             # Env loader & Firebase Admin SDK setup
│   │   ├── controllers/        # Express route handlers
│   │   ├── middleware/         # Firebase ID token verification & error handler
│   │   ├── routes/             # /api/health, /api/leads, /api/dashboard
│   │   ├── services/           # Firestore repository & LeadService business logic
│   │   ├── types/              # Backend TypeScript types
│   │   ├── validators/         # Zod input & query schemas
│   │   ├── app.ts              # Express app factory
│   │   └── index.ts            # Server entry point
│   ├── .env.example
│   ├── package.json
│   └── vitest.config.ts
├── firestore.rules             # Per-user Firestore security rules
├── firestore.indexes.json      # Composite Firestore indexes
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node v24) and **npm**
- A **Firebase project** with **Authentication (Email/Password)** and **Cloud Firestore** enabled

---

## Installation Instructions

Install dependencies separately for the backend and frontend:

```bash
# 1. Install backend dependencies
cd task-2-mini-crm/server
npm install

# 2. Install frontend dependencies
cd ../client
npm install
```

---

## Environment Configuration

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in your Firebase Admin service account values:

```bash
cp server/.env.example server/.env
```

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-firebase-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Alternatively, set `GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/serviceAccountKey.json` (never commit JSON key files).

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env` and fill in your Firebase Web App credentials:

```bash
cp client/.env.example client/.env
```

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
```

---

## Firebase Setup Instructions

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create or select a project.
2. **Enable Authentication**: Navigate to **Build → Authentication → Sign-in method** and enable **Email/Password**.
3. **Create Cloud Firestore**: Navigate to **Build → Firestore Database**, create a database in production mode, and deploy `firestore.rules` and `firestore.indexes.json`:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
4. **Frontend Web App Credentials**: Go to **Project Settings → Your apps → Web app (`</>`)** and copy the SDK config values into `client/.env`.
5. **Backend Service Account**: Go to **Project Settings → Service accounts → Generate new private key**, and place the `project_id`, `client_email`, and `private_key` values into `server/.env`.

---

## Development Commands

Run both servers in separate terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
cd task-2-mini-crm/server
npm run dev

# Terminal 2 — Vite React Client (http://localhost:5173)
cd task-2-mini-crm/client
npm run dev
```

---

## Testing Instructions

Backend tests use **Vitest + Supertest** with an in-memory repository and mocked token verifier so all API routes, auth checks, validation, ownership isolation, notes, follow-ups, and dashboard aggregation run deterministically without live Firebase credentials.

Frontend tests use **Vitest + React Testing Library + jsdom** with mocked auth/API context.

```bash
# Run backend tests
cd task-2-mini-crm/server
npm test

# Run frontend tests
cd task-2-mini-crm/client
npm test
```

---

## Production Build Instructions

```bash
# Type-check and build backend (outputs to server/dist/)
cd task-2-mini-crm/server
npm run typecheck
npm run build

# Type-check and build frontend (outputs to client/dist/)
cd task-2-mini-crm/client
npm run typecheck
npm run build
```

---

## API Endpoint Documentation

All `/api/leads` and `/api/dashboard` endpoints require `Authorization: Bearer <Firebase_ID_Token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check and Firebase configuration status |
| `GET` | `/api/leads` | List authenticated user's leads (`search`, `status`, `source`, `followUpFilter`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/leads/:id` | Retrieve a single lead owned by the authenticated user |
| `POST` | `/api/leads` | Create a new lead (and initial note if `notes` is provided) |
| `PUT` | `/api/leads/:id` | Update lead fields, status, or follow-up details |
| `PATCH` | `/api/leads/:id/follow-up` | Update follow-up date and/or mark follow-up complete/reopened |
| `DELETE` | `/api/leads/:id` | Delete a lead and its associated notes subcollection |
| `GET` | `/api/leads/:id/notes` | List chronological notes for a lead |
| `POST` | `/api/leads/:id/notes` | Add a new note to a lead |
| `GET` | `/api/dashboard/stats` | Retrieve KPI totals, conversion rate, status/source breakdowns, recent leads, and follow-up summary |

---

## Deployment Instructions

- **Backend**: Deploy `server/` to Render, Railway, Cloud Run, or Fly.io. Run `npm run build` and start with `npm start`. Configure `PORT`, `CLIENT_ORIGIN`, and Firebase Admin environment variables in your host's secret manager.
- **Frontend**: Deploy `client/` to Vercel, Netlify, or Firebase Hosting (`npm run build` outputs `client/dist/`). Configure `VITE_API_BASE_URL` to point to your deployed Express API URL and add all `VITE_FIREBASE_*` variables. Ensure the deployed frontend URL is added to `CLIENT_ORIGIN` on the backend and to Firebase Authentication's **Authorized domains**.

---

## Security Notes

- Never commit `.env`, `.env.*` (other than `.env.example`), or Firebase service-account JSON keys.
- Firebase Admin private keys must remain strictly on the backend (`server/.env`).
- Every protected route verifies the Firebase ID token via `firebase-admin/auth` and enforces `lead.ownerId === req.user.uid` so users cannot read or mutate other users' leads.
- `firestore.rules` provides defense-in-depth at the database layer.

---

## Known Limitations

- Search across `fullName`, `email`, and `company` is performed server-side over the authenticated user's leads because Cloud Firestore does not natively support multi-field case-insensitive substring queries without an external search index. For workspaces with tens of thousands of leads per user, integrating Algolia or Typesense is recommended.
- Live Firebase Auth and Cloud Firestore persistence require adding your own Firebase project credentials in `client/.env` and `server/.env`.
