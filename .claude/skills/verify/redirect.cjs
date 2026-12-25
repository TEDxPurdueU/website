// node .claude/skills/verify/redirect.cjs <slug> <source>   e.g. ... yc-event flyer
// Opens a short link the way a flyer scan would and prints where it tries to go.
const { chromium } = require('playwright');
(async () => {
  const [slug, source] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route(/posthog\.com/, (r) => r.fulfill({ status: 200, body: '{}' }));
  let target = '';
  // Stop at the destination instead of loading someone else's site.
  await page.route((url) => url.hostname !== 'localhost', (r) => {
    if (r.request().isNavigationRequest()) target = r.request().url();
    r.abort();
  });
  await page.goto(`http://localhost:4173/${slug}?utm_source=${source}`).catch(() => {});
  await page.waitForTimeout(3000);
  console.log('goes to:', target || 'NOWHERE (redirect did not fire)');
  await browser.close();
})();
