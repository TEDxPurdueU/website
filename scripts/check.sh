#!/bin/bash
# Everything a change must pass before a PR: types, the production build, and a
# look at what the build produced. Takes about 10 s from a fresh clone.
# The Stop hook (.claude/hooks/on-stop.sh) runs it in cloud sessions.
cd "$(dirname "$0")/.." || exit 1

[ -x node_modules/.bin/vite ] || npm ci || exit 1

failed=()
npm run check || failed+=("svelte-check (needs 0 errors and 0 warnings)")
node --check api/shortlinks.js || failed+=("api/shortlinks.js has a syntax error")

# Start from nothing, so an old build/ cannot hide a build that failed or went
# somewhere else. The build prints a screen of file sizes, so show it only
# when it fails (the end of it is where the error is).
log=$(mktemp)
rm -rf build
built=0
if npm run build > "$log" 2>&1; then built=1; else tail -n 30 "$log" >&2; failed+=("build"); fi
rm -f "$log"

# Short links are printed on flyers and QR codes, so a broken one cannot be
# fixed after the fact. Each must come out as a redirect page to its own URL. A
# slug that reuses the name of a real page (/team) builds without error but
# serves that page instead, which only this check catches.
if [ $built = 1 ]; then
node - <<'EOF' || failed+=("pages or short links (see above)")
const { existsSync, readFileSync, statSync } = require('fs');
const problems = [];
const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const parse = (file) => {
  try { return JSON.parse(read(file)); } catch (e) { problems.push(`${file}: ${e.message}`); return []; }
};
parse('vercel.json');
const made = parse('src/lib/shortlinks.json');

// These are already on flyers or in emails, so they must never go missing. The
// first three are written in src/lib/shortlinks.js, so the JSON may not reuse them.
const fixed = ['apply', 'nominate', 'speak'];
const printed = ['yc-event', 'student-apply', 'student-appply', ...fixed];
const names = made.map((link) => link.slug);
for (const slug of new Set(names.filter((slug, i) => names.indexOf(slug) !== i))) problems.push(`slug "${slug}" is listed twice`);
for (const slug of names.filter((slug) => fixed.includes(slug))) problems.push(`slug "${slug}" is already in src/lib/shortlinks.js, so the JSON entry is ignored`);

for (const { slug, url } of [...printed.map((slug) => ({ slug })), ...made]) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) problems.push(`slug "${slug}" must be lowercase letters, digits and dashes`);
  if (url !== undefined) {
    let host = '';
    try { host = new URL(url).hostname; } catch { /* reported just below */ }
    if (!/^https:\/\//.test(url) || !host.includes('.') || /(^|\.)tedxpurdueu\.org$/.test(host)) problems.push(`/${slug}: "${url}" must be an https address outside tedxpurdueu.org`);
  }
  const html = existsSync(`build/${slug}.html`) ? read(`build/${slug}.html`) : '';
  if (!html) problems.push(`/${slug} has no page in build/`);
  else if (!html.includes('Taking you to the')) problems.push(`/${slug} is not a redirect page (a real page uses that name)`);
  else if (url && !html.includes(url) && !html.includes(url.replaceAll('&', '&amp;'))) problems.push(`/${slug} does not go to ${url}`);
}
for (const file of ['index.html', '404.html', 'sitemap.xml', 'sponsor.pdf']) {
  if (!existsSync(`build/${file}`) || !statSync(`build/${file}`).size) problems.push(`build/${file} is missing`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
EOF
fi

if [ ${#failed[@]} -gt 0 ]; then
  printf 'FAILED: %s\n' "${failed[@]}" >&2
  exit 1
fi
echo "All checks passed"
