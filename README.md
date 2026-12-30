# ZERX XIT v7

Node server (Node 18+) + static front end. Run `npm install` once (uses `pg` and `@aws-sdk/client-s3`).

## Run
    npm install
    node server.js            # http://localhost:3000
    # required env: DATABASE_URL  AWS_ACCESS_KEY_ID  AWS_SECRET_ACCESS_KEY  AWS_ENDPOINT_URL_S3  AWS_REGION  S3_BUCKET
    # production (e.g. Render): also set  TRUST_PROXY=1  SETUP_TOKEN=<secret>
    # the app_state table is created automatically on first start
    npm test                  # unit tests

## First login
Open `/admin`. On first run it asks you to **create** the admin username and password. They are hashed (scrypt) and stored in `DATA_DIR/db.json`.
No credentials exist in the code. Set `SETUP_TOKEN` before deploying so nobody else can claim the admin account first.

## Verification flow
1. Visitor opens every configured join channel (WhatsApp, Telegram or another HTTPS destination; managed in Admin > Verification). Channel links open the channel directly in a new tab; only the Share step uses the WhatsApp share composer. Keep at least one WhatsApp and one Telegram channel configured.
2. Visitor shares the invite on WhatsApp N times (default 5). The ad text and link are editable in admin; blank share link = this site. Put `{link}` in the ad text to place the share link exactly where you want it.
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

## Device database
`public/js/engine.js` holds ~1,600 phones across 39 brands (specs are estimated tiers). The same file runs in the browser for instant search (type `Vi` and every Vivo model appears) and on the server for calculation. Phones not listed still work: the engine estimates from the brand and model family.

## Not included
Tutorial/content editors beyond the settings above, email alerts.
Only upload files you own the rights to. Files that modify the game or bypass its protection can get players banned.

## Admin panel (/admin)
First visit: the username and password you enter become the admin login and sign-up locks for good. They are stored only as a salted scrypt hash in the data folder; nothing is in the code. Open /admin right after deploying (or set SETUP_TOKEN so only you can create the admin).
Pages: live dashboard, sensi analytics (CSV export), devices (add phones to the search), verification + a multi-channel manager and restricted devices, announcements, referrals (?ref=code), files, Gemini AI engine, site and branding (effects toggles), account.
