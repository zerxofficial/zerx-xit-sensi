# ZERX XIT v7

Zero-dependency Node server (Node 18+) + static front end. No `npm install` needed.

## Run
    node server.js            # http://localhost:3000
    # production (e.g. Render): set env  TRUST_PROXY=1  SETUP_TOKEN=<secret>  DATA_DIR=/path/to/persistent/disk

## First login
Open `/admin`. On first run it asks you to **create** the admin username and password. They are hashed (scrypt) and stored in `DATA_DIR/db.json`.
No credentials exist in the code. Set `SETUP_TOKEN` before deploying so nobody else can claim the admin account first.

## Verification flow
1. Visitor opens every configured join channel (WhatsApp, Telegram or another HTTPS destination; managed in Admin > Verification). Keep at least one WhatsApp and one Telegram channel configured.
2. Visitor shares the invite on WhatsApp N times (default 5). The ad text and link are editable in admin; blank share link = this site.
3. Visitor enters the code you post in the channels (set it in admin). 3 wrong codes restrict the device for 24h.
4. The server calculates the profile and unlocks downloads. Default: 1 generation per verification (editable).

Honest limits: the site cannot verify that a visitor really joined a channel or that a message was delivered. It confirms WhatsApp was opened and the visitor returned, at a safe pace.

## Security in this build
scrypt password hashing, HttpOnly + SameSite cookies, CSRF header + Origin check on admin writes, login and setup rate limits,
strict CSP (no inline scripts), nosniff/frame/referrer headers, HSTS on https, server-side generation and unlock state,
uploads limited by size and ZIP/APK magic bytes and stored outside the web root, downloads gated by session, path-traversal guard.
Use HTTPS and a persistent disk. Free hosts with ephemeral disks lose uploads and settings on restart.

## Images and branding
- Default logo: `public/img/logo.jpg`. Replace the file, or upload a new one in Admin > Settings > Brand images (JPG/PNG/WebP, 2 MB max).
- Maxim demo: the drag preview shows a drawn stand-in figure. To show real character art, drop your own image at `public/img/maxim.png` or upload it in the admin. Only use art you have the rights to.
- Footer links (Telegram, WhatsApp, YouTube) are editable in the admin panel.

## Gemini AI (admin panel > AI engine)
The admin pastes a Gemini API key, picks a model (default `gemini-2.5-flash`), tests it, and switches it on. On each generation the server sends the visitor's device details and play style to Gemini together with the built-in engine's baseline, and uses the refined values. Values are clamped to +/-12 of the baseline and kept in descending order. If Gemini is off, slow (9 s) or returns something invalid, the built-in engine result is used, so generation never fails.
The key never reaches the browser. Env options: `GEMINI_API_KEY` (wins over a saved key, set on the host) and `SECRET_KEY` (encrypts a key saved from the admin panel with AES-256-GCM).

## Device database and generator profile
`public/js/engine.js` holds ~1,600 phones across 39 brands. The existing instant search and auto-detection remain in place. After detection or selection, the generator shows an editable device-specification review for model, chipset, GPU, RAM, screen size, browser-reported pixel dimensions, PPI, current DPI and refresh rate. Unknown physical specifications remain blank rather than being presented as detected. The selected processor class and gameplay context are passed to the existing server-side generation pipeline and Gemini prompt. Browser APIs cannot reliably read physical RAM, exact chipset, PPI or current Android DPI; users can verify and edit those fields.

## Not included
Tutorial/content editors beyond the settings above, email alerts.
Only upload files you own the rights to. Files that modify the game or bypass its protection can get players banned.

## Admin panel (/admin)
First visit: the username and password you enter become the admin login and sign-up locks for good. They are stored only as a salted scrypt hash in the data folder; nothing is in the code. Open /admin right after deploying (or set SETUP_TOKEN so only you can create the admin).
Pages: live dashboard, sensi analytics (CSV export), devices (add phones to the search), verification + a multi-channel manager and restricted devices, announcements, referrals (?ref=code), files, Gemini AI engine, site and branding (effects toggles), account.
