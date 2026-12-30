<div align="center">

<img src="public/img/logo.jpg" alt="ZERX XIT" width="112" height="112">

# ZERX XIT SENSI

**Free Fire sensitivity generator. Built for your device, checked server-side, tuned by an optional Gemini engine.**

<br>

<a href="https://zerx-xit-sensi.onrender.com/"><img src="https://img.shields.io/badge/%E2%96%B6%20%20OPEN%20LIVE%20WEBSITE-TAP%20TO%20VISIT-E5262D?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open live website"></a>

<a href="https://zerx-xit-sensi.onrender.com/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fzerx-xit-sensi.onrender.com%2F&up_message=ONLINE&down_message=WAKING%20UP&label=LIVE%20STATUS&style=for-the-badge&up_color=2EA44F&down_color=F59E0B" alt="Live status"></a>
<a href="https://t.me/zerx_xits"><img src="https://img.shields.io/badge/TELEGRAM-JOIN%20NOW-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram"></a>
<a href="https://whatsapp.com/channel/0029Vb7lJZ12ER6kwDPt042K"><img src="https://img.shields.io/badge/WHATSAPP-JOIN%20NOW-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp channel"></a>

<img src="https://img.shields.io/badge/NODE-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node 18+">
<img src="https://img.shields.io/badge/NEON-POSTGRESQL-00E599?style=flat-square&logo=neon&logoColor=111111" alt="Neon PostgreSQL database">
<img src="https://img.shields.io/badge/S3-FILE%20STORAGE-F59E0B?style=flat-square&logo=amazons3&logoColor=white" alt="S3 storage">
<img src="https://img.shields.io/badge/GEMINI-AI%20ENGINE-8E75B2?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini">
<img src="https://img.shields.io/badge/DEPLOYED%20ON-RENDER-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render">
<img src="https://img.shields.io/badge/SECURITY-CSP%20%C2%B7%20CSRF%20%C2%B7%20SCRYPT-E5262D?style=flat-square" alt="Security">

<br><br>

<a href="https://zerx-xit-sensi.onrender.com/">
  <img src="https://image.thum.io/get/wait/15/width/1280/crop/820/noanimate/https://zerx-xit-sensi.onrender.com/?preview=20261230c" alt="Live preview of zerx-xit-sensi.onrender.com" width="880">
</a>

<sub>LIVE PREVIEW. This is a real, automatically refreshed capture of the website. Click it to open the site.</sub>

<br><br>

**[Live Website](https://zerx-xit-sensi.onrender.com/)** &nbsp;·&nbsp; **[Features](#features)** &nbsp;·&nbsp; **[How it works](#how-it-works)** &nbsp;·&nbsp; **[Quick start](#quick-start)** &nbsp;·&nbsp; **[Admin panel](#admin-panel)** &nbsp;·&nbsp; **[Security](#security)** &nbsp;·&nbsp; **[Structure](#project-structure)**

</div>

<br>

## Features

| | |
|---|---|
| **Device-aware engine** | About 1,600 phones across 39 brands. Search as you type, and unlisted phones are estimated from brand and model family. |
| **Server-side generation** | The profile is calculated on the server. Verification and unlock state never live in the browser. |
| **Neon PostgreSQL** | Persistent application state is stored in Neon Postgres, including settings, device data, statistics and verification state. |
| **Gemini refinement** | Optional. Values are clamped to ±12 of the built-in baseline, and any failure falls back to the built-in result. |
| **Verification gate** | Join channels, share the invite, enter the channel code. All steps are configurable in the admin panel. |
| **Multi-channel manager** | WhatsApp, Telegram or any HTTPS destination. On Android, links open the app chooser and land on the channel. |
| **Live admin dashboard** | Traffic, generations, shares, verified users, restricted devices and CSV export. |
| **Files and downloads** | APK and drag-practice ZIP, stored in S3, gated by session, checked by magic bytes. |
| **Hardened by default** | scrypt, HttpOnly cookies, CSRF header and Origin check, strict CSP with no inline scripts, rate limits. |

<br>

## Database and file storage

ZERX XIT uses **Neon PostgreSQL** as its managed database. The Node.js server connects through the `pg` driver using `DATABASE_URL`. On startup, it checks the database connection and creates `public.zerx_app_state` automatically if it does not already exist. The application persists its state as JSONB in that table, including admin settings, device records, generation statistics, verification state and session data.

Uploaded APK and drag-practice files, along with uploaded branding images, are stored separately in **S3-compatible object storage** using the AWS S3 API. Neon handles the PostgreSQL database; S3 handles file objects.

| Service | Responsibility |
|---|---|
| **Neon PostgreSQL** | Managed PostgreSQL database and persistent application state. |
| **S3-compatible storage** | Uploaded APK, drag-practice ZIP and branding files. |
| **Render** | Hosts the Node.js web application. |

<br>

## How it works

```mermaid
flowchart LR
    A[Pick device and play style] --> B[Join channels]
    B --> C[Share the invite on WhatsApp]
    C --> D[Enter the channel code]
    D --> E[Server calculates the profile]
    E --> F[Result and gated downloads]
```

1. **Join.** The visitor opens every configured channel. Channel links open in the same tab, and on Android the app chooser appears so the visitor can pick WhatsApp, WhatsApp Business or any Telegram app. Keep at least one WhatsApp and one Telegram channel configured.
2. **Share.** The visitor shares the invite on WhatsApp N times (default 5). The ad text is editable, and `{link}` in the text is replaced with the share link. A blank share link means this site.
3. **Code.** The visitor enters the code you post in the channels. Three wrong codes restrict the device for 24 hours.
4. **Generate.** The server calculates the profile and unlocks downloads. Default: 1 generation per verification, editable in the admin panel.

> **Honest limits.** A website cannot prove that someone really joined a channel or that a message was delivered. ZERX XIT confirms that the app was opened and the visitor came back, at a safe pace.

<br>

## Quick start

```bash
npm install
node server.js          # http://localhost:3000
npm test                # unit tests
```

The `public.zerx_app_state` table in Neon PostgreSQL is created automatically on first start.

### Environment variables

| Variable | Required | Purpose |
|---|:---:|---|
| `DATABASE_URL` | yes | Neon PostgreSQL connection string for persistent app state |
| `AWS_ACCESS_KEY_ID` | yes | S3 access key |
| `AWS_SECRET_ACCESS_KEY` | yes | S3 secret key |
| `AWS_ENDPOINT_URL_S3` | yes | S3 endpoint URL |
| `AWS_REGION` | yes | S3 region |
| `S3_BUCKET` | yes | Bucket for uploaded files |
| `SETUP_TOKEN` | production | Only the holder can create the first admin account |
| `TRUST_PROXY` | production | Set to `1` behind Render or any reverse proxy |
| `GEMINI_API_KEY` | optional | Wins over a key saved in the admin panel |
| `SECRET_KEY` | optional | Encrypts a saved Gemini key with AES-256-GCM |
| `DATA_DIR` | optional | Folder for local data |
| `MAX_UPLOAD_MB` | optional | Upload limit, default 150 |
| `PORT` | optional | Server port, default 3000 |

### Deploy on Render

1. Create a **Web Service** from this repository. Build command `npm install`, start command `node server.js`.
2. Add the environment variables above, including `TRUST_PROXY=1` and a private `SETUP_TOKEN`.
3. Open `/admin` right after the first deploy and create the admin account.
4. The included workflow **Keep ZERX XIT Awake** pings the site every 5 minutes so the free tier stays warm and the live preview above stays accurate.

<br>

## Admin panel

Open `/admin`. On first run it asks you to **create** the username and password. They are stored only as a salted scrypt hash. No credentials exist in the code.

| Page | What it does |
|---|---|
| **Dashboard** | Live traffic, generations, shares and verified users, plus announcements. |
| **Sensi analytics** | Every generation with a CSV export. |
| **Devices** | Add phones to the search database. |
| **Verification** | Channels, share count, code, gap between shares, restricted devices. |
| **Referrals** | Track `?ref=code` links. |
| **Files** | Upload, publish and unpublish the APK and drag ZIP. |
| **AI engine** | Paste a Gemini key, pick a model, test it, switch it on. |
| **Site and branding** | Title, footer links, logo, effects toggles. |
| **Account** | Change the admin password. |

<details>
<summary><b>Gemini AI engine details</b></summary>

<br>

On each generation the server sends the visitor's device details and play style to Gemini, together with the built-in baseline, and uses the refined values. Values are clamped to ±12 of the baseline and kept in descending order. If Gemini is off, slower than 9 seconds, or returns something invalid, the built-in result is used, so generation never fails. The key never reaches the browser.

</details>

<details>
<summary><b>Device database details</b></summary>

<br>

`public/js/engine.js` holds about 1,600 phones across 39 brands. Specs are estimated tiers. The same file runs in the browser for instant search (type `Vi` and every Vivo model appears) and on the server for calculation.

</details>

<details>
<summary><b>Images and branding</b></summary>

<br>

- Default logo: `public/img/logo.jpg`. Replace the file, or upload a new one in **Admin > Site > Brand images** (JPG, PNG or WebP, 2 MB max).
- Maxim demo: the drag preview shows a drawn stand-in figure. To show real character art, add your own image at `public/img/maxim.png` or upload it in the admin panel. Only use art you have the rights to.
- Footer links (Telegram, WhatsApp, YouTube) are editable in the admin panel.

</details>

<br>

## Security

- scrypt password hashing, HttpOnly and SameSite cookies
- CSRF header plus Origin check on every admin write
- Rate limits on login, setup and public endpoints
- Strict CSP with no inline scripts, plus nosniff, frame and referrer headers, and HSTS on HTTPS
- Server-side generation and unlock state
- Uploads limited by size and ZIP or APK magic bytes, stored outside the web root
- Downloads gated by session, path-traversal guard

Use HTTPS. Set `SETUP_TOKEN` before the first deploy so nobody else can claim the admin account.

<br>

## Project structure

```text
.
├── server.js                  API, sessions, admin, uploads, Gemini
├── verification-state.js      verification and share-gap rules
├── public/
│   ├── index.html             website
│   ├── css/                   site.css · admin.css
│   ├── js/
│   │   ├── app.js             website logic and verification UI
│   │   └── engine.js          device database and sensitivity engine
│   ├── admin/                 admin panel
│   └── img/                   logo and brand images
├── tests/                     unit tests and iOS WebKit smoke test
└── .github/workflows/         keep-awake ping · iOS WebKit check
```

<br>

## Notes

- Only upload files you own the rights to. Files that modify the game or bypass its protection can get players banned.
- Free hosts with ephemeral disks lose local files on restart. Neon PostgreSQL keeps application state persistent, while uploaded files are stored in S3-compatible object storage.
- Not included: tutorial or content editors beyond the settings above, and email alerts.
