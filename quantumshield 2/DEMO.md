# QuantumShield

A React and TypeScript frontend for reviewing sample bank email alerts. The overview opens immediately. Click the logo for the introduction. For a short demo, open the HDFC message and choose **Explain prediction**, then compare metrics under **Quantum Analysis**.

## Run locally

Use Node.js 24 with npm. Extract the archive and open the quantumshield directory in a terminal.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. No credentials are needed. On Windows, use npm.cmd if PowerShell blocks npm.ps1.

| Command | Purpose |
| --- | --- |
| npm run check | TypeScript validation |
| npm test | Reconcile every sample report with its waterfall |
| npm run build | Type-check and compile into dist |
| npm run preview | Serve the compiled version locally |

For installation, serve dist at the root of an HTTPS origin or localhost. The production build registers public/sw.js and uses public/manifest.json and the two PNG icons. Use the browser install menu where supported. The service worker caches the app shell and excludes API traffic. Bump the cache version when changing the shell.

## Source map

| Location | Contents |
| --- | --- |
| src/main.tsx | Router, dashboard frame, menus, theme and dialogs |
| src/components/common.tsx | Shared controls, demo session and table |
| src/pages/Dashboard.tsx | Metrics, charts, CSV export and alerts |
| src/pages/Mail.tsx | Providers, activity replay and history |
| src/pages/Report.tsx and src/weights.ts | Evidence and illustrative SHAP contributions |
| src/pages/Research.tsx | Model metrics and quantum circuit |
| src/pages/Public.tsx and Settings.tsx | Landing, auth and preferences |
| src/data.ts | Synthetic messages, providers and model scores |
| src/services/api.ts | Axios adapters |
| src/style.css | Tailwind import, themes and breakpoints |
| qa.html and test.mjs | Viewport smoke test and data assertions |

## Routes

Append the fragment to the app origin. Hash routing works on static hosting.

| Fragment | View |
| --- | --- |
| #/ | Overview |
| #/welcome | Introduction |
| #/login, #/register, #/forgot | Authentication forms |
| #/accounts | Mailboxes |
| #/monitoring | Replay, pause and filters |
| #/history | Search and filter reports |
| #/threat/0 | Evidence and predictions |
| #/explain/0 | Feature contributions for the same report |
| #/quantum | Circuit and experimental comparison |
| #/analytics | Datasets, confusion matrix and metrics |
| #/settings | Demo preferences and reset |

IDs range from 0 to 179. Omitting the ID selects the first email. The history repeats six scenarios across 30 days. Overview statistics represent a separate illustrative population. The feed replays selected messages while the monitoring screen is open. Only the theme is saved across reloads. Attachment, inactivity lock and retention controls preview preferences without enforcing backend policies. Reset clears demo preferences only.

## FastAPI integration

The frontend does not include a Python server, provider registrations or trained models. Use only synthetic data until the integration is complete. Copy .env.example to .env.local, uncomment VITE_API_BASE_URL and restart Vite to enable auth and authorization requests. Configure FastAPI for the exact frontend origin and credentialed requests. Implement server-side sessions, CSRF controls and provider callbacks before collecting any credentials. Keep provider secrets and refresh tokens on the server.

| Method and path relative to the base | Contract |
| --- | --- |
| POST /auth/login, /auth/register, /auth/forgot | Accept email and, except for forgot, password. Return a message and establish a session for valid logins. |
| POST /oauth/start | Accept provider and scope (login or mail). Return an HTTPS authorization URL in url. |
| POST /imap/start | Return an HTTPS setup URL. Handle IMAP authentication and TLS on the server. |
| GET /accounts, DELETE /accounts/{id} | List authorized mailboxes or revoke access and stop subscriptions. |
| POST /monitoring, GET /monitoring/events | Set active and fetch classified events. |
| GET /analysis/{id}, /classical/{id}, /quantum/{id}, /shap/{id} | Return metadata, checks, scores, confidence and per-feature explanations. |
| GET /notifications, /history, /analytics | Return alerts, filtered records and evaluation metrics. |

Only auth and connection initiation are wired to HTTP. To go live, validate the session before routing, replace useDemo and fixture imports with authenticated queries using the exported api methods, and wire revocation, profile, deletion and consent to verified server responses. Add loading, failure and empty states for each query. Keep sample and live sessions separate. Never substitute fixtures for a failed live query. Replace the sample badge only after the full data path is connected.

## Verification

In Chromium at 1440, 768, 390 and 320 CSS pixels, all 13 routes rendered headings without page-level horizontal overflow. Run the dev server and visit /qa.html to repeat the viewport checks. Desktop dashboard-to-report navigation was also checked. Physical Android and iOS devices, offline installation, external account connections and model accuracy were not tested.
