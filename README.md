# Jobipply

Jobipply is a MERN job application copilot for frontend and full-stack roles. The MVP is built around automatic job discovery: users create a profile once, scheduled source adapters populate the job feed, and users decide what to save, ignore, draft, review, and approve.

## Stack

- React + TypeScript + Vite + Tailwind
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- Redis/BullMQ-ready worker structure
- JWT auth
- Mock LLM provider
- Source-adapter-based job discovery

## Safety Rules

- Jobipply never auto-submits applications.
- Jobipply never sends emails.
- Approval marks an application `ready_to_submit`; the user must still submit manually.
- Cover letters are generated from profile facts and editable before approval.
- Agent actions are logged in `AgentRun`.
- LinkedIn/Indeed login scraping, captcha bypassing, anti-bot bypassing, and automated Apply flows are intentionally not implemented.

## Job Discovery

`JobDiscoveryAgent` runs automatically on server startup and then once per day at the configured local server time. The client does not need to be open for discovery to run, but the server process and MongoDB must stay running.

Configure the daily run time with:

```env
JOB_DISCOVERY_DAILY_TIME=08:00
JOB_DISCOVERY_RUN_ON_START=true
```

It pulls jobs through adapters that implement:

- `name`
- `type`: `api`, `rss`, `career_page`, `licensed_provider`, `mock`, or `manual`
- `fetchJobs()`
- `normalizeJob()`
- `isEnabled()`

Initial adapters:

- `MockJobSourceAdapter`: enabled by default for development.
- `ArbetsformedlingenJobTechAdapter`: Sweden JobTech/Platsbanken public JobSearch API.
- `EuresAdapter`: placeholder for EU jobs.
- `CompanyCareerPageAdapter`: placeholder for explicitly allowed company career pages.
- `LicensedProviderAdapter`: placeholder for future paid provider integrations.

Jobs are deduplicated by either exact `sourceUrl` or case-insensitive `company + title + location`.

## LinkedIn, Indeed, and External Job Pages

For research use, the Jobs page includes a manual external capture form. Paste a LinkedIn, Indeed, or other external job URL plus the visible job/application text, and Jobipply recreates the opportunity as a local job record.

From there, you can draft, edit, review, and approve readiness inside Jobipply without submitting anything automatically.

## Gmail Status Tracking

Jobipply can connect to Gmail with read-only OAuth and scan for recruiter/application emails. It stores matched messages in `EmailMessage`, classifies them with `EmailTrackingAgent`, and updates matched applications for these statuses:

- `confirmation` -> `confirmation_received`
- `interview` -> `interview`
- `assessment` -> `assessment`
- `rejection` -> `rejected`
- `offer` -> `offer`

Recruiter replies and unknown emails are logged without an automatic status change.

Setup:

1. Create a Google Cloud project.
2. Enable the Gmail API.
3. Configure the OAuth consent screen.
4. Create an OAuth web client.
5. Add this redirect URI:

   ```txt
   http://localhost:4000/api/integrations/gmail/callback
   ```

6. Add credentials to `server/.env`:

   ```env
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:4000/api/integrations/gmail/callback
   GMAIL_SCAN_INTERVAL_MINUTES=60
   GMAIL_SCAN_RUN_ON_START=false
   ```

7. Restart the server, then use **Profile -> Connect Gmail**.

The Gmail integration uses `https://www.googleapis.com/auth/gmail.readonly`. Gmail scopes are restricted by Google, so personal/test use works through a test OAuth app, while public production use may require Google verification.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment examples:

   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

3. Start MongoDB locally.

4. Seed demo data:

   ```bash
   npm run seed --workspace server
   ```

   Demo login:

   - Email: `demo@jobipply.local`
   - Password: `password123`

5. Run the app:

   ```bash
   npm run dev
   ```

   - API: `http://localhost:4000`
   - Web: `http://localhost:5173`

## Useful Scripts

```bash
npm run dev
npm run build
npm run seed --workspace server
```

## API Surface

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/profile`
- `PUT /api/profile`
- `GET /api/jobs`
- `POST /api/jobs/import`
- `POST /api/jobs/capture-external`
- `GET /api/jobs/:id`
- `POST /api/jobs/:id/save`
- `POST /api/jobs/:id/ignore`
- `POST /api/jobs/:id/generate-application`
- `GET /api/applications`
- `GET /api/applications/:id`
- `PUT /api/applications/:id`
- `POST /api/applications/:id/request-review`
- `GET /api/application-reviews/:id`
- `PUT /api/application-reviews/:id`
- `POST /api/application-reviews/:id/approve`
- `POST /api/application-reviews/:id/reject`
- `GET /api/dashboard`
- `GET /api/integrations/gmail/status`
- `POST /api/integrations/gmail/connect-url`
- `GET /api/integrations/gmail/callback`
- `POST /api/integrations/gmail/disconnect`
- `POST /api/integrations/gmail/scan-now`

## MVP TODOs

- TODO: Add production Google OAuth verification/security review before public Gmail rollout.
- TODO: Add real notification delivery for `NotificationService`.
- TODO: Add licensed job data providers and approved API integrations for production job discovery.
