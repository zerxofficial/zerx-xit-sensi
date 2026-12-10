const { webkit } = require('playwright');

const base = (process.env.BASE_URL || 'https://zerx-xit-sensi.onrender.com').replace(/\/$/, '');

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

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('PASS: WebKit mobile-viewport smoke test');
    console.log('PASS: public page, config API, admin login page and status API');
    console.log('PASS: no horizontal overflow or uncaught page errors');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
