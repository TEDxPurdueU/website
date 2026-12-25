// node .claude/skills/verify/redirect.cjs <slug> [source]   e.g. ... yc-event flyer
// Opens a short link the way a flyer scan would and prints where it goes.
// Exits 1 if the site is not running on port 4173.
const { chromium } = require('playwright');
(async () => {
  const [slug, source = 'flyer'] = process.argv.slice(2);
  const start = `http://localhost:4173/${slug}?utm_source=${source}`;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let target = '';
  // Stop at an outside destination instead of loading someone else's site.
  await page.route((url) => url.hostname !== 'localhost', (route) => {
    if (route.request().isNavigationRequest()) {
      target = route.request().url();
      route.abort();
    } else route.continue();
  });
  // Added last, so it wins: PostHog calls go to a stub and test visits stay out of real analytics.
  await page.route(/posthog\.com/, (route) => route.fulfill({ status: 200, body: '{}' }));
  await page.goto(start);
  await page.waitForTimeout(3000);
  console.log('goes to:', target || (page.url() !== start ? page.url() : 'NOWHERE (no redirect)'));
  await browser.close();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
