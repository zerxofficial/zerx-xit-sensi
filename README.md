# ZERX XIT

A device-aware Free Fire sensitivity profile generator with a browser-based frontend, Node.js API, verification workflow, and admin control panel.

> ZERX XIT provides sensitivity starting points and practice guidance. It does not guarantee headshots, game performance, or specific gameplay outcomes.

## Features

- Device and model search backed by the built-in device catalogue.
- Sensitivity profiles adjusted by device information, play style, and fine-tuning.
- Optional server-side Gemini assistance, controlled from the admin panel.
- Configurable WhatsApp, Telegram, and other HTTPS join channels.
- Verification, share-progress, and generation-unlock workflow.
- Admin dashboard for devices, analytics, announcements, downloads, branding, and settings.
- Published APK and drag-file downloads stored in S3-compatible object storage.
- PostgreSQL-backed application state.

## Technology

- **Runtime:** Node.js 18 or newer
- **Server:** Node.js HTTP server
- **Frontend:** HTML, CSS, and browser JavaScript
- **Database:** PostgreSQL (Neon-compatible)
- **File storage:** S3-compatible object storage
- **Optional AI:** Google Gemini API

## Project layout

```text
.
├── public/
│   ├── admin/          # Admin interface
│   ├── css/            # Frontend and admin styles
│   ├── img/            # Default visual assets
│   └── js/             # Browser app and device/sensitivity engine
├── tests/              # Node.js test suite
├── server.js           # HTTP server and API
├── verification-state.js
├── package.json
└── README.md
```

## Requirements

- Node.js 18+
- npm
- A PostgreSQL database
- An S3-compatible bucket and credentials

## Configuration

Set the following environment variables in your deployment environment. Do not commit real credentials or secret values.

| Variable | Required | Purpose |
|---|---:|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AWS_ACCESS_KEY_ID` | Yes | Object-storage access key |
| `AWS_SECRET_ACCESS_KEY` | Yes | Object-storage secret |
| `AWS_ENDPOINT_URL_S3` | Yes | S3-compatible endpoint |
| `AWS_REGION` | Yes | Object-storage region |
| `S3_BUCKET` | Yes | Bucket used for uploaded files |
| `SETUP_TOKEN` | Recommended | Restricts first-admin setup |
| `TRUST_PROXY` | Deployment-dependent | Set to `1` when running behind a trusted reverse proxy |
| `PORT` | No | HTTP port; defaults to `3000` |
| `DATA_DIR` | No | Local temporary data directory |
| `MAX_UPLOAD_MB` | No | Upload size limit in MB; defaults to `150` |
| `GEMINI_API_KEY` | No | Server-side Gemini key; takes precedence over a key saved in Admin |
| `SECRET_KEY` | No | Encrypts a Gemini key saved through Admin |

The application creates its PostgreSQL state table during startup. Uploaded files are stored in the configured object-storage bucket.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set the required environment variables in your shell or local environment manager.

3. Start the server:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The admin panel is available at `/admin`. On first setup, create the administrator account. Configure `SETUP_TOKEN` before exposing a fresh deployment so an unintended visitor cannot claim the initial admin account.

## Tests

Run the automated test suite with:

```bash
npm test
```

Tests use Node.js's built-in test runner.

## Verification workflow

The current generation flow is:

1. Open each configured join channel.
2. Complete the configured WhatsApp share steps.
3. Enter the verification code published by the site administrator.
4. Generate a profile and access any downloads that the administrator has published.

The server records channel-open events and share returns. It cannot independently prove that a visitor joined a channel or that a message was delivered to another person.

Channel URLs and labels are managed in **Admin → Verification**. On Android, the frontend has platform-specific handoff handling for WhatsApp and Telegram links; other platforms use their normal web destinations.

## Admin panel

The admin interface is served at `/admin`. Available areas include the dashboard and analytics, device catalogue additions, verification and channel settings, restricted devices, announcements, referrals, published files, AI settings, site branding, and account settings.

Use a strong, unique administrator password. Keep setup and API secrets in deployment environment variables, never in source control.

## Deployment notes

The project is configured for a Node.js hosting environment such as Render. Configure all required environment variables and connect the service to the `main` branch.

Use a persistent PostgreSQL database and S3-compatible object storage for application state and uploaded files. The local `DATA_DIR` is not a substitute for those production services.

After deployment, confirm the service health and review the deployment logs before treating a release as live.

## Security and operational notes

- Keep credentials, tokens, database URLs, and private configuration out of Git.
- Use HTTPS in production.
- Set `TRUST_PROXY=1` only when the service is behind a trusted proxy that supplies the expected forwarding headers.
- Keep dependencies updated and review security advisories.
- Back up the PostgreSQL database and object-storage bucket.
- Only upload and distribute files and artwork that you have permission to use.

## License

No open-source license is currently declared. All rights remain with the respective project owner unless a license is added to this repository.
