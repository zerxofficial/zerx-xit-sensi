const { chromium, webkit } = require('playwright');

const base = (process.env.BASE_URL || 'https://zerx-xit-sensi.onrender.com').replace(/\/$/, '');
const fs = require('node:fs');
const path = require('node:path');
const appSource = fs.readFileSync(path.join(__dirname, '../public/js/app.js'), 'utf8');
if (!appSource.includes('href="${esc(ch.url)}"')) {
  throw new Error('Join Channel links are not rendered as same-tab links');
}
if (appSource.includes('href="${esc(ch.url)}" target="_blank"')) {
  throw new Error('Join Channel links must not open a new tab');
}
if (!appSource.includes("location.href='https://wa.me/?text='+encodeURIComponent(msg)")) {
  throw new Error('WhatsApp share must use the HTTPS universal share link');
}
if (appSource.includes("location.href='whatsapp://send?text='+encodeURIComponent(msg)")) {
  throw new Error('Legacy whatsapp:// share redirect is still present');
}


async function waitForSite(request) {
  let lastError;
  for (let i = 0; i < 30; i++) {
    try {
      const response = await request.get(base, { timeout: 10000 });
      if (response.ok()) return;
      lastError = new Error(`Site returned HTTP ${response.status()}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
  throw lastError || new Error('Site did not become available');
}

(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isLandscape: false,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });

  const errors = [];
  try {
    const request = context.request;
    await waitForSite(request);

    const page = await context.newPage();
    page.on('pageerror', error => errors.push(`Public page: ${error.message}`));

    const home = await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!home || !home.ok()) throw new Error('Public homepage did not load successfully');

    await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 0);
    const config = await page.evaluate(async () => {
      const response = await fetch('/api/config', { cache: 'no-store' });
      return { status: response.status, body: await response.json() };
    });
    if (config.status !== 200 || !config.body || !config.body.title) {
      throw new Error('Public configuration API did not return valid site data');
    }

    const publicWidth = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth
    }));
    if (publicWidth.document > publicWidth.viewport + 2) {
      throw new Error(`Public page has horizontal overflow: ${JSON.stringify(publicWidth)}`);
    }

    const admin = await context.newPage();
    admin.on('pageerror', error => errors.push(`Admin page: ${error.message}`));
    const adminResponse = await admin.goto(base + '/admin', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });
    if (!adminResponse || !adminResponse.ok()) {
      throw new Error('Admin page did not load successfully');
    }
    await admin.locator('#lf').waitFor({ state: 'visible', timeout: 15000 });

    const status = await admin.evaluate(async () => {
      const response = await fetch('/api/admin/status', { cache: 'no-store' });
      return { status: response.status, body: await response.json() };
    });
    if (status.status !== 200 || typeof status.body.authed !== 'boolean') {
      throw new Error('Admin status endpoint did not return the expected response');
    }

    const adminWidth = await admin.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth
    }));
    if (adminWidth.document > adminWidth.viewport + 2) {
      throw new Error(`Admin page has horizontal overflow: ${JSON.stringify(adminWidth)}`);
    }

    // Exercise the real admin Add Channel click path with an isolated mocked admin API.
    const adminFlow = await context.newPage();
    adminFlow.on('pageerror', error => errors.push(`Admin Add Channel flow: ${error.message}`));
    let addRequests = 0;
    let storedChannels = [
      { id: 'wa', platform: 'whatsapp', label: 'WhatsApp Channel', url: 'https://whatsapp.com/channel/example' },
      { id: 'tg', platform: 'telegram', label: 'Telegram Channel', url: 'https://t.me/example' }
    ];
    const settings = {
      title: 'ZERX XIT', wa: storedChannels[0].url, tg: storedChannels[1].url,
      yt: 'https://youtube.com/@example', shareUrl: '', adText: 'Smoke test',
      code: 'ZERX FOR 2027', need: 5, gens: 1, gapMs: 10000, maintenance: false,
      ai: { enabled: false, model: 'gemini-3.5-flash-lite' }, notices: [],
      fx: { spot: true, art: true }
    };
    const stats = {
      sessions: 0, shares: 0, verified: 0, badCodes: 0, generations: 0,
      refVisits: 0, dl: { app: 0, drag: 0 }, devices: {},
      ai: { ok: 0, fail: 0 }, hourly: {}, styles: {}, refs: {}
    };
    const adminData = () => ({
      settings: { ...settings, channels: storedChannels.map(ch => ({ ...ch })) },
      stats, files: {}, brand: [], log: [], user: 'smoke', catalog: 100,
      devices: [], notices: [], locks: [], refs: [], gens: [],
      ai: { enabled: false, model: settings.ai.model, hasKey: false, masked: '', source: 'admin', encrypted: false }
    });
    await adminFlow.route('**/api/admin/**', async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      if (path.endsWith('/status')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ setup: false, authed: true, csrf: 'smoke-csrf', needsToken: false }) });
      }
      if (path.endsWith('/data')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(adminData()) });
      }
      if (path.endsWith('/live')) {
        const now = Date.now(), hour = Math.floor(now / 3600000);
        const series = Array.from({ length: 24 }, (_, i) => [hour - 23 + i, 0, 0, 0, 0]);
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ now, online: 0, series, gens: [], log: [], stats }) });
      }
      if (path.endsWith('/channel-add') && request.method() === 'POST') {
        addRequests++;
        const body = request.postDataJSON();
        storedChannels = storedChannels.concat(body.channel);
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, settings: { ...settings, channels: storedChannels } }) });
      }
      return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'Unexpected admin smoke-test route: ' + path }) });
    });
    await adminFlow.goto(base + '/admin', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await adminFlow.locator('#mb').click();
    await adminFlow.locator('#sb [data-go="ver"]').waitFor({ state: 'visible', timeout: 15000 });
    await adminFlow.locator('#sb [data-go="ver"]').click();
    await adminFlow.locator('#chlabel').fill('Smoke Test Channel');
    await adminFlow.locator('#churl').fill('https://t.me/zerx_smoke_test');
    await adminFlow.locator('button[data-a="chadd"]').click();
    await adminFlow.locator('#toast').filter({ hasText: 'Channel added and published.' }).waitFor({ state: 'visible', timeout: 10000 });
    if (addRequests !== 1) throw new Error(`Add Channel made ${addRequests} API requests instead of exactly one`);
    if (storedChannels.length !== 3 || !storedChannels.some(ch => ch.label === 'Smoke Test Channel' && ch.platform === 'whatsapp' && ch.url === 'https://t.me/zerx_smoke_test')) {
      throw new Error('Add Channel did not persist the submitted channel through the API');
    }
    if (errors.some(message => message.includes('Admin Add Channel flow'))) throw new Error('Admin Add Channel flow raised a JavaScript error');
    await adminFlow.reload({ waitUntil: 'domcontentloaded' });
    await adminFlow.locator('#mb').click();
    await adminFlow.locator('#sb [data-go="ver"]').click();
    await adminFlow.locator('#channelList').getByText('Smoke Test Channel').waitFor({ state: 'visible', timeout: 10000 });
    await adminFlow.close();
    console.log('PASS: admin Add Channel click, success notification, and reload persistence');

    const chrome = await chromium.launch();
    const desktopContext = await chrome.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1
    });
    try {
      const desktop = await desktopContext.newPage();
      desktop.on('pageerror', error => errors.push(`Chromium desktop page: ${error.message}`));
      await desktop.route('**/css/site.css', route =>
        route.fulfill({
          path: 'public/css/site.css',
          contentType: 'text/css'
        })
      );
      const desktopHome = await desktop.goto(base + '/', {
        waitUntil: 'networkidle', timeout: 30000
      });
      if (!desktopHome || !desktopHome.ok()) {
        throw new Error('Chromium desktop homepage did not load successfully');
      }
      const desktopLayout = await desktop.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        columns: getComputedStyle(document.querySelector('.hero')).gridTemplateColumns
          .trim().split(/\s+/).length
      }));
      if (desktopLayout.document > desktopLayout.viewport + 2) {
        throw new Error(`Desktop page has horizontal overflow: ${JSON.stringify(desktopLayout)}`);
      }
      if (desktopLayout.columns < 2) {
        throw new Error(`Desktop hero did not use its two-column layout: ${JSON.stringify(desktopLayout)}`);
      }

      const desktopAdmin = await desktopContext.newPage();
      desktopAdmin.on('pageerror', error => errors.push(`Chromium admin page: ${error.message}`));
      const desktopAdminResponse = await desktopAdmin.goto(base + '/admin', {
        waitUntil: 'domcontentloaded', timeout: 30000
      });
      if (!desktopAdminResponse || !desktopAdminResponse.ok()) {
        throw new Error('Chromium desktop admin page did not load successfully');
      }
      const desktopAdminWidth = await desktopAdmin.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth
      }));
      if (desktopAdminWidth.document > desktopAdminWidth.viewport + 2) {
        throw new Error(`Desktop admin has horizontal overflow: ${JSON.stringify(desktopAdminWidth)}`);
      }
    } finally {
      await desktopContext.close();
      await chrome.close();
    }

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('PASS: WebKit mobile-viewport smoke test');
    console.log('PASS: Chromium desktop public and admin layout smoke test');
    console.log('PASS: public config API, admin status API, no horizontal overflow or page errors');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
