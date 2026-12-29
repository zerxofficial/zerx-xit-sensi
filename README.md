# ZERX XIT v7

Node.js server (Node 18+) with a static front end. The current deployment uses Neon Postgres for application state and S3-compatible object storage for uploaded files.

## Run locally
    npm install
    npm start                 # http://localhost:3000

The server requires `DATABASE_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, and `S3_BUCKET`. For Render, also set `TRUST_PROXY=1`. Keep secrets in the host's environment settings; never put them in source files.

## First login
Open `/admin`. On first run it asks you to create the admin username and password. Passwords are stored as salted scrypt hashes in the persistent Neon application state. Set `SETUP_TOKEN` before deployment so only the intended admin can claim the account.

## Standard verification flow
1. Visitor opens the WhatsApp channel and every Telegram channel configured in Admin > Verification.
2. Visitor shares the invite on WhatsApp the configured number of times.
3. Visitor enters the current code posted by the admin.
4. The built-in sensitivity generator calculates the profile and unlocks downloads. The number of generations per verification is configurable.

The site cannot verify actual channel membership or message delivery. It records that the channel links were opened and the visitor returned.

## Device and gameplay profile
The generator accepts a selected phone plus optional chipset, GPU, RAM, screen resolution, refresh rate, screen size, pixel density, display DPI, Smallest width, OS version, release year and device-use duration. Visitors can also describe their experience, control layout, aim preference, movement style, scope preference and performance issues. Unknown specifications should be left blank rather than guessed.

The built-in phone catalogue is a tier / refresh-rate / screen-size baseline. Admin-added device entries can include the extended specification fields.

## Gemini AI (Admin > AI engine)
The admin configures and enables Gemini. Visitors must explicitly tick **Request AI-generated sensitivity** for an AI request to run. AI generation is separately rate-limited and does not require the standard share / verification flow. It does not unlock downloads. If Gemini fails or returns invalid data, the request reports the failure; it does not silently fall back to the built-in engine.

The API key stays on the server. `GEMINI_API_KEY` (when set) takes precedence over the admin-saved key. `SECRET_KEY` encrypts keys saved from the admin panel with AES-256-GCM. The AI request uses Google Search grounding to research missing exact-model specifications and displays available source links. Transient network, rate-limit and server errors are retried once. Research results are only applied when grounding sources are returned; visitor-entered values take priority. Browser detection can read limited signals such as screen dimensions, pixel ratio, browser, OS hints, memory hints, CPU thread count, touch points and a best-effort refresh-rate estimate. Browsers cannot reliably read the phone's chipset, physical screen size, current Android display DPI or Smallest width, so those values are researched from sources or left for the visitor to confirm.

## Admin panel (/admin)
Pages include dashboard, sensitivity analytics (CSV export), device catalogue management, verification and restricted-device management, announcements, referrals, file publishing, Gemini settings, site branding and account settings. Verification settings support up to 20 named join links in total. Each link can independently be WhatsApp or Telegram (for example, WhatsApp channel 1, WhatsApp channel 2, Telegram channel 1 and Telegram channel 2). Visitors must open every configured link before continuing.

## Security and files
The server uses HttpOnly / SameSite cookies, CSRF and Origin checks on admin writes, rate limits, strict CSP, security headers, upload size and file-signature checks, storage outside the web root, and download gating. Use HTTPS and persistent storage. Only upload files you own the rights to. Files that modify the game or bypass its protection can get players banned.
