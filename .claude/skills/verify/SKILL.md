---
name: verify
description: Check a change to the TEDxPurdueU site by building it and looking at the pages it touches, on mobile and desktop. Use before committing or opening a PR.
---

Works from a fresh clone, headless, with no secrets. The site is static, so there is no data to seed.

1. **Checks.** `bash scripts/check.sh` must end with `All checks passed`. It installs dependencies if they are missing.

2. **Serve the build.** Needs step 1 first, since it serves `build/`.
   ```
   node_modules/.bin/vite preview --port 4173 --strictPort > /tmp/preview.log 2>&1 & echo $! > /tmp/preview.pid
   ```
   Stop it when done with `kill $(cat /tmp/preview.pid)`. `/sponsor` only works on Vercel (a rewrite in `vercel.json`), so locally open `/sponsor.pdf`.

3. **Look at what changed.** For each page the change touches:
   ```
   node .claude/skills/verify/shot.cjs /team /tmp/team
   ```
   It writes `/tmp/team-mobile.png` and `/tmp/team-desktop.png` (390 and 1280 px wide) and prints the page it landed on, console errors and whether the page scrolls sideways. It never leaves our own site, so a short link shows the redirect page, not the destination. Open the screenshots and look at them. Playwright is preinstalled in cloud sessions; elsewhere run `npx playwright install chromium` once and `npm i --no-save playwright`. The script sends PostHog calls to a stub so test visits stay out of real analytics.

4. **Short links.** Follow a link like a flyer scan would:
   ```
   node .claude/skills/verify/redirect.cjs yc-event flyer
   ```
   It prints where the link goes: the real destination with `utm_source=flyer` added, or the page it lands on for links that point inside the site (`student-apply`). It exits 1 if the site is not running. It cannot check that a visit is counted: PostHog sent nothing from headless Chromium, so look at PostHog itself for that.

5. **Try something that should fail**, and confirm that it does:
   - `curl -s -o /dev/null -w '%{http_code}' localhost:4173/not-a-page` gives `404`.
   - `node .claude/skills/verify/redirect.cjs team x` prints `NOWHERE (no redirect)`, because `/team` is a real page and not a short link.
   - For anything new, try the input a visitor could get wrong, such as a blocked-storage browser or a link opened with no `utm_source`.

In the PR, paste the `check.sh` result, the screenshot paths (or the images) and what the failing cases printed. If a step here no longer works, say so and fix this file rather than skipping it.
