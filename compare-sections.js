const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });

  // Original
  const page = await context.newPage();
  await page.goto('https://kodomo-senkyo.ikilab.org/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Scroll through the page and take screenshots at key positions
  const positions = [0, 800, 1400, 2000, 2600, 3200, 3800, 4400];
  for (const y of positions) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `screenshots/orig-at-${y}.png` });
  }

  // Clone
  const page2 = await context.newPage();
  await page2.goto('http://localhost:8080/', { waitUntil: 'networkidle', timeout: 15000 });
  await page2.waitForTimeout(1000);

  for (const y of positions) {
    await page2.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page2.waitForTimeout(300);
    await page2.screenshot({ path: `screenshots/clone-at-${y}.png` });
  }

  await browser.close();
  console.log('Done');
})();
