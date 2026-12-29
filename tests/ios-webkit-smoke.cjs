const { chromium, webkit } = require('playwright');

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

    await page.locator('#deviceSpecs').waitFor({ state: 'visible', timeout: 15000 });
    if (await page.locator('#deviceSpecs [data-spec]').count() !== 10) {
      throw new Error('Editable device specification form did not render all expected fields');
    }
    await page.locator('#mOt').click();
    await page.locator('#q').fill('Vivo V23e');
    await page.locator('#sres .row[data-n]').first().waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('#sres .row[data-n]').first().click();
    await page.locator('#deviceSpecs').waitFor({ state: 'visible' });
    if (!(await page.locator('[data-spec="name"]').inputValue()).toLowerCase().includes('vivo')) {
      throw new Error('Selecting a search result did not populate the device specification form');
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
