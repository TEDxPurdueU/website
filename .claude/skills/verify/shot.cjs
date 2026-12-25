// node .claude/skills/verify/shot.cjs <path> <outprefix>   e.g. ... /team /tmp/team
// Screenshots a page of the site on port 4173 at phone and desktop width.
// Exits 1 if the site is not running.
const { chromium } = require('playwright');
(async () => {
  const [path, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const [name, width, height] of [['mobile', 390, 844], ['desktop', 1280, 800]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    // Stay on our own site: a short link would otherwise photograph someone else's page.
    await page.route((url) => url.hostname !== 'localhost', (route) =>
      route.request().isNavigationRequest() ? route.abort() : route.continue()
    );
    // Added last, so it wins: PostHog calls go to a stub and test visits stay out of real analytics.
    await page.route(/posthog\.com/, (route) => route.fulfill({ status: 200, body: '{}' }));
    await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${out}-${name}.png`, fullPage: true });
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const landed = new URL(page.url()).pathname;
    console.log(name, 'sideways scroll:', sideways, 'page:', landed, problems.length ? problems : 'no console errors');
  }
  await browser.close();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
