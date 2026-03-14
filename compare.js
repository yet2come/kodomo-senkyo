const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });

  // Screenshot original site
  console.log('Capturing original site...');
  const pageOriginal = await context.newPage();
  await pageOriginal.goto('https://kodomo-senkyo.ikilab.org/', {
    waitUntil: 'networkidle',
    timeout: 30000,
  });
  await pageOriginal.waitForTimeout(2000);
  await pageOriginal.screenshot({ path: 'screenshots/original-full.png', fullPage: true });
  await pageOriginal.screenshot({ path: 'screenshots/original-top.png' });
  // Scroll to middle
  await pageOriginal.evaluate(() => window.scrollTo(0, 2000));
  await pageOriginal.waitForTimeout(500);
  await pageOriginal.screenshot({ path: 'screenshots/original-mid.png' });
  // Scroll to bottom
  await pageOriginal.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await pageOriginal.waitForTimeout(500);
  await pageOriginal.screenshot({ path: 'screenshots/original-bottom.png' });

  // Screenshot clone site
  console.log('Capturing clone site...');
  const pageClone = await context.newPage();
  await pageClone.goto('http://localhost:8080/', {
    waitUntil: 'networkidle',
    timeout: 15000,
  });
  await pageClone.waitForTimeout(1000);
  await pageClone.screenshot({ path: 'screenshots/clone-full.png', fullPage: true });
  await pageClone.screenshot({ path: 'screenshots/clone-top.png' });
  await pageClone.evaluate(() => window.scrollTo(0, 2000));
  await pageClone.waitForTimeout(500);
  await pageClone.screenshot({ path: 'screenshots/clone-mid.png' });
  await pageClone.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await pageClone.waitForTimeout(500);
  await pageClone.screenshot({ path: 'screenshots/clone-bottom.png' });

  // Metrics comparison
  const getMetrics = async (page) => page.evaluate(() => ({
    height: document.body.scrollHeight,
    width: document.body.scrollWidth,
    images: document.querySelectorAll('img').length,
    brokenImages: Array.from(document.querySelectorAll('img')).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src),
    links: document.querySelectorAll('a').length,
    sections: document.querySelectorAll('section').length,
  }));

  const orig = await getMetrics(pageOriginal);
  const clone = await getMetrics(pageClone);

  console.log('\n=== Comparison Report ===');
  console.log(`Height:   Original=${orig.height}px  Clone=${clone.height}px  (diff: ${clone.height - orig.height}px)`);
  console.log(`Images:   Original=${orig.images}  Clone=${clone.images}`);
  console.log(`Links:    Original=${orig.links}  Clone=${clone.links}`);
  console.log(`Sections: Original=${orig.sections}  Clone=${clone.sections}`);

  if (clone.brokenImages.length > 0) {
    console.log('\nBroken images on clone:');
    clone.brokenImages.forEach(s => console.log(`  - ${s}`));
  } else {
    console.log('\nAll images loaded on clone.');
  }

  console.log('\nScreenshots saved to screenshots/');
  await browser.close();
})();
