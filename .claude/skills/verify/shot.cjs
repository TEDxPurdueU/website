// node .claude/skills/verify/shot.cjs <path> <outprefix>   e.g. ... /team /tmp/team
const { chromium } = require('playwright');
(async () => {
  const [path, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const [name, width, height] of [['mobile', 390, 844], ['desktop', 1280, 800]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    // Keep test visits out of the real PostHog project.
    await page.route(/posthog\.com/, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${out}-${name}.png`, fullPage: true });
    console.log(name, 'sideways scroll:', (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), problems.length ? problems : 'no console errors');
  }
  await browser.close();
})();
