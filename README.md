<div align="center">

# ZERX XIT

**A device-aware Free Fire sensitivity profile generator.**

Build a practical starting profile for your device, refine your settings, and manage the experience from one streamlined web application.

[![Live application](https://img.shields.io/badge/OPEN%20LIVE%20APP-42E0B5?style=for-the-badge&logo=googlechrome&logoColor=08111C)](https://zerx-xit-sensi.onrender.com)
[![CI](https://img.shields.io/github/actions/workflow/status/zerxofficial/zerx-xit-sensi/ci.yml?branch=main&style=for-the-badge&label=checks)](https://github.com/zerxofficial/zerx-xit-sensi/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-5278FF?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-POWERED-315B9A?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

[Live app](https://zerx-xit-sensi.onrender.com) · [Repository](https://github.com/zerxofficial/zerx-xit-sensi) · [Issues](https://github.com/zerxofficial/zerx-xit-sensi/issues) · [Actions](https://github.com/zerxofficial/zerx-xit-sensi/actions)

</div>

---

## Overview

ZERX XIT brings a browser-based sensitivity generator, a Node.js API, PostgreSQL-backed application state, and an administration dashboard into one project.

Choose a device, generate a device-aware starting profile, and adjust it through practice. Sensitivity values are recommendations to test—not guaranteed results. Device behaviour, game settings, and personal play style all matter.

## What’s included

| Area | Capabilities |
|:--|:--|
| **Device catalogue** | Browse supported device brands and models. |
| **Sensitivity generator** | Generate device-aware starting values and fine-tune a profile. |
| **Optional AI assistance** | Server-side Gemini integration, configured through Admin. |
| **Verification** | Configurable channel steps, share progress, and generation unlock. |
| **Community channels** | Manage WhatsApp, Telegram, and other HTTPS channel destinations. |
| **Administration** | Manage devices, analytics, announcements, files, branding, and settings. |
| **File delivery** | Publish APK and other downloads through S3-compatible storage. |
| **Persistent data** | Store application state in PostgreSQL. |

## Live application

<div align="center">

### [ZERX XIT — Open the live application](https://zerx-xit-sensi.onrender.com)

The live link opens the deployed application. GitHub displays this README as documentation; it cannot embed the interactive website directly inside the page.

</div>

## Technology

| Layer | Implementation |
|:--|:--|
| Runtime | Node.js 18+ |
| Server | Node.js HTTP server |
| Client | HTML, CSS, and vanilla JavaScript |
| Database | PostgreSQL |
| File storage | S3-compatible object storage |
| Optional AI | Google Gemini |
| Hosting | Render |
| Quality checks | GitHub Actions |

## Quick start

### Requirements

- Node.js 18 or newer
- npm
- PostgreSQL
- An S3-compatible bucket and credentials for file-storage features

### Run locally

```bash
git clone https://github.com/zerxofficial/zerx-xit-sensi.git
cd zerx-xit-sensi
npm install
```

Create your local environment file from the template:

```bash
cp .env.example .env
```

Add the required configuration, then start the server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). The administration interface is available at `/admin`.

For a fresh deployment, configure `SETUP_TOKEN` before exposing the service and use the protected first-admin setup flow.

## Configuration

Configure secrets in your local environment or hosting provider. **Do not commit real credentials.**

| Variable | Requirement | Purpose |
|:--|:--:|:--|
| `DATABASE_URL` | Required | PostgreSQL connection string. |
| `AWS_ACCESS_KEY_ID` | Required | Object-storage access key. |
| `AWS_SECRET_ACCESS_KEY` | Required | Object-storage secret. |
| `AWS_ENDPOINT_URL_S3` | Required | S3-compatible endpoint. |
| `AWS_REGION` | Required | Storage region. |
| `S3_BUCKET` | Required | Bucket used for published uploads. |
| `SETUP_TOKEN` | Recommended | Protects initial administrator setup. |
| `TRUST_PROXY` | Conditional | Set to `1` only behind a trusted reverse proxy. |
| `PORT` | Optional | HTTP port; defaults to `3000`. |
| `DATA_DIR` | Optional | Local temporary-data directory. |
| `MAX_UPLOAD_MB` | Optional | Upload limit; defaults to `150`. |
| `GEMINI_API_KEY` | Optional | Server-side Gemini API key. |
| `SECRET_KEY` | Optional | Encryption key for a Gemini key saved in Admin. |

See [`.env.example`](.env.example) for the full environment template.

## Verification flow

The configured user journey is:

1. Open each required channel destination.
2. Complete the configured WhatsApp share steps.
3. Enter the verification code published by the site administrator.
4. Generate a sensitivity profile and access available downloads.

Channel destinations and labels are managed in **Admin → Verification**. The application can record channel-open events and share returns; it cannot independently prove that someone joined a channel or that a message was delivered.

On Android, WhatsApp and Telegram links use platform-aware handoff handling. Other platforms use their regular web destinations.

## Project structure

```text
zerx-xit-sensi/
├── .github/
│   └── workflows/       # CI and repository automation
├── public/
│   ├── admin/            # Administration interface
│   ├── css/              # Application stylesheets
│   ├── img/              # Application images
│   └── js/               # Browser app and sensitivity engine
├── tests/                # Automated tests
├── server.js             # HTTP server and API routes
├── verification-state.js # Verification state helpers
├── package.json          # Scripts and dependencies
├── .env.example          # Environment variable template
├── .gitignore
├── .editorconfig
└── README.md
```

## Development checks

Run the automated test suite:

```bash
npm test
```

Check the main JavaScript files for syntax errors:

```bash
node --check server.js
node --check verification-state.js
node --check public/js/app.js
node --check public/js/engine.js
node --check public/admin/admin.js
```

The [GitHub Actions](https://github.com/zerxofficial/zerx-xit-sensi/actions) page shows the results of repository workflows. Check the latest run after pushing changes.

## Deployment

ZERX XIT runs as a Node.js web service.

1. Connect the repository and select the `main` branch.
2. Configure PostgreSQL and S3-compatible storage.
3. Set `SETUP_TOKEN` before the first administrator setup.
4. Use `npm start` as the start command.
5. Review the build and runtime logs, then verify the deployed application.

Use PostgreSQL and object storage for durable production data. Do not rely on a local temporary directory as permanent storage.

## Design system

The documentation identity uses a restrained **midnight / cobalt / mint** palette. The colours below describe the project's documentation direction; GitHub controls the actual README page background, typography, and Markdown component styling.

| Token | Hex | Role |
|:--|:--|:--|
| **Obsidian** | `#090E1A` | Primary dark foundation |
| **Carbon** | `#111B2D` | Secondary dark surface |
| **Cobalt** | `#5278FF` | Primary action and links |
| **Mint** | `#42E0B5` | Live status and key highlights |
| **Ice** | `#DCE7F7` | High-contrast text |
| **Amber** | `#FFBE55` | Caution and secondary emphasis |

## Security and maintenance

- Keep API keys, database URLs, tokens, and credentials out of source control.
- Use HTTPS in production.
- Enable trusted-proxy handling only when the hosting environment is configured for it.
- Keep dependencies updated and review security advisories.
- Back up PostgreSQL and object-storage data.
- Publish only files and artwork you are authorised to distribute.

## License

No open-source license is currently declared. Until a license is added, the source remains subject to the project owner's rights and is not granted an open-source reuse license.

---

<div align="center">

**ZERX XIT**  
*Built for control. Tuned to your device.*

[Open the live application](https://zerx-xit-sensi.onrender.com) · [View source on GitHub](https://github.com/zerxofficial/zerx-xit-sensi)

</div>
