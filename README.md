<div align="center">

<img src="assets/zerx-xit-banner.svg" alt="ZERX XIT — Device-aware sensitivity profiles" width="100%">

<br>

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-42E8C2?style=for-the-badge&logo=nodedotjs&logoColor=08111C)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-3C91FF?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Render](https://img.shields.io/badge/Deployment-Render-A78BFA?style=for-the-badge&logo=render&logoColor=white)](https://render.com/)
[![Status](https://img.shields.io/badge/Project-Private%20Use-F5B942?style=for-the-badge)](#)

[![Open Live Website](https://img.shields.io/badge/OPEN%20LIVE%20WEBSITE-42E8C2?style=for-the-badge&logo=googlechrome&logoColor=08111C)](https://zerx-xit-sensi.onrender.com)

**A device-aware Free Fire sensitivity profile generator.**

Tune your setup with device-specific starting points, practical controls, and a streamlined generation workflow.

**Live application:** [zerx-xit-sensi.onrender.com](https://zerx-xit-sensi.onrender.com) · **Source code:** [GitHub repository](https://github.com/zerxofficial/zerx-xit-sensi)

[Overview](#-overview) · [Features](#-features) · [Stack](#-technology-stack) · [Setup](#-getting-started) · [Configuration](#-configuration) · [Structure](#-project-structure)

</div>

---

## ◈ Overview

ZERX XIT combines a browser-based sensitivity generator with a Node.js API, PostgreSQL-backed application state, and an administration dashboard.

The project is designed around a simple idea: give players a useful sensitivity starting point based on their device, then let them refine it through practice.

> Sensitivity values are starting points, not guaranteed outcomes. Results vary by device, game settings, and individual play style.

## ◈ Features

| Module | What it does |
|:--|:--|
| **Device catalogue** | Find devices and models from the built-in catalogue. |
| **Sensitivity profiles** | Generate device-aware starting values and fine-tune them. |
| **AI assistance** | Optional server-side Gemini integration, managed through Admin. |
| **Channel management** | Configure WhatsApp, Telegram, and other HTTPS join channels. |
| **Verification flow** | Channel-open tracking, share progress, and generation unlock. |
| **Admin dashboard** | Manage devices, analytics, announcements, files, branding, and settings. |
| **File delivery** | Publish APK and drag-file downloads through S3-compatible storage. |
| **Persistent state** | Store application state in PostgreSQL. |

## ◈ Technology stack

<div align="center">

| Layer | Technology |
|:--|:--|
| Runtime | Node.js 18+ |
| Backend | Node.js HTTP server |
| Frontend | HTML · CSS · Vanilla JavaScript |
| Database | PostgreSQL |
| Object storage | S3-compatible storage |
| Optional AI | Google Gemini |
| Hosting | Render-compatible Node.js service |
| Automation | GitHub Actions |

</div>

## ◈ Project structure

```text
zerx-xit-sensi/
├── .github/
│   └── workflows/       # CI, browser smoke tests, uptime workflow
├── assets/              # Repository artwork and visual assets
├── public/
│   ├── admin/            # Administration interface
│   ├── css/              # Application stylesheets
│   ├── img/              # Application images
│   └── js/               # Browser application and sensitivity engine
├── tests/                # Automated tests
├── server.js             # HTTP server and API routes
├── verification-state.js # Verification state helpers
├── package.json          # Scripts and dependencies
├── .env.example          # Environment variable template
├── .gitignore
├── .editorconfig
└── README.md
```

## ◈ Getting started

### Requirements

- Node.js 18 or newer
- npm
- PostgreSQL database
- S3-compatible object-storage bucket and credentials

### Install and run

```bash
git clone https://github.com/zerxofficial/zerx-xit-sensi.git
cd zerx-xit-sensi
npm install
```

Create a local `.env` file using the template:

```bash
cp .env.example .env
```

Fill in the required values, then start the server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). The administration interface is served at `/admin`.

For a fresh deployment, configure `SETUP_TOKEN` before exposing the service and use the protected first-admin setup flow.

## ◈ Configuration

Set secrets in your local environment or hosting provider. **Never commit real credentials.**

| Variable | Requirement | Description |
|:--|:--:|:--|
| `DATABASE_URL` | Required | PostgreSQL connection string. |
| `AWS_ACCESS_KEY_ID` | Required | Object-storage access key. |
| `AWS_SECRET_ACCESS_KEY` | Required | Object-storage secret. |
| `AWS_ENDPOINT_URL_S3` | Required | S3-compatible endpoint URL. |
| `AWS_REGION` | Required | Storage region. |
| `S3_BUCKET` | Required | Bucket for published uploads. |
| `SETUP_TOKEN` | Recommended | Protects initial administrator setup. |
| `TRUST_PROXY` | Conditional | Set to `1` only behind a trusted reverse proxy. |
| `PORT` | Optional | HTTP port; defaults to `3000`. |
| `DATA_DIR` | Optional | Local temporary-data directory. |
| `MAX_UPLOAD_MB` | Optional | Upload limit in MB; defaults to `150`. |
| `GEMINI_API_KEY` | Optional | Server-side Gemini API key. |
| `SECRET_KEY` | Optional | Encryption key for a Gemini key saved in Admin. |

See [`.env.example`](.env.example) for the complete template.

## ◈ Verification flow

The current user flow is:

1. Open each configured join channel.
2. Complete the configured WhatsApp share steps.
3. Enter the verification code published by the site administrator.
4. Generate a sensitivity profile and access any published downloads.

Channel URLs and labels are configured in **Admin → Verification**. The application records channel-open events and share returns; it cannot independently confirm that a user joined a channel or that a message was delivered.

On Android, WhatsApp and Telegram links use platform-specific handoff handling. Other platforms use their regular web destinations.

## ◈ Development and quality checks

Run the project's automated tests:

```bash
npm test
```

Check key JavaScript files for syntax errors:

```bash
node --check server.js
node --check verification-state.js
node --check public/js/app.js
node --check public/js/engine.js
node --check public/admin/admin.js
```

GitHub Actions contains the repository's automated checks. Review workflow results on the **Actions** tab after pushes and pull requests.

## ◈ Deployment

ZERX XIT is designed to run as a Node.js web service.

1. Connect the repository's `main` branch to the hosting service.
2. Configure the required PostgreSQL and object-storage environment variables.
3. Configure `SETUP_TOKEN` before first-admin setup.
4. Deploy using `npm start`.
5. Review build and runtime logs, then verify the deployed service.

Use persistent PostgreSQL and object storage for production data. A local temporary directory should not be treated as durable production storage.

## ◈ Visual identity

The repository artwork uses a dark technical palette with a restrained cyan-to-blue accent.

| Token | Colour | Hex |
|:--|:--:|:--|
| **Midnight** | ![Midnight](https://img.shields.io/badge/-%20-080D18?style=flat-square) | `#080D18` |
| **Deep navy** | ![Deep navy](https://img.shields.io/badge/-%20-101C32?style=flat-square) | `#101C32` |
| **Signal cyan** | ![Signal cyan](https://img.shields.io/badge/-%20-42E8C2?style=flat-square) | `#42E8C2` |
| **Electric blue** | ![Electric blue](https://img.shields.io/badge/-%20-3C91FF?style=flat-square) | `#3C91FF` |
| **Soft violet** | ![Soft violet](https://img.shields.io/badge/-%20-A78BFA?style=flat-square) | `#A78BFA` |
| **Warm amber** | ![Warm amber](https://img.shields.io/badge/-%20-F5B942?style=flat-square) | `#F5B942` |

The palette is intended for project documentation and artwork. GitHub controls the actual page background, typography, and standard Markdown table styling; custom CSS is not applied to repository pages.

## ◈ Security and maintenance

- Keep API keys, database URLs, tokens, and credentials out of source control.
- Use HTTPS in production.
- Only enable trusted-proxy handling when the deployment environment is configured for it.
- Keep dependencies updated and review security advisories.
- Back up PostgreSQL and object-storage data.
- Only publish files and artwork you are authorised to distribute.

## ◈ License

No open-source license is currently declared. Unless a license is added, the source remains subject to the project owner's rights and is not granted an open-source reuse license.

---

<div align="center">

**ZERX XIT** · Built for control, tuned for your device.

<sub>Repository documentation · Maintained on the default branch</sub>

</div>
