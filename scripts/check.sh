#!/bin/bash
# Everything a change must pass before a PR: types, the production build, and a
# look at what the build produced. Takes about 10 s from a fresh clone.
# The Stop hook (.claude/hooks/on-stop.sh) runs it in cloud sessions.
cd "$(dirname "$0")/.." || exit 1

[ -d node_modules ] || npm ci || exit 1

failed=()
npm run check || failed+=("svelte-check (needs 0 errors and 0 warnings)")
npm run build || failed+=("build")

# Short links are printed on flyers and QR codes, so a broken one cannot be
# fixed after the fact. Each must come out as a redirect page. A slug that
# reuses the name of a real page (/team) builds without error but serves that
# page instead, which only this check catches.
if [ -d build ]; then
  slugs=$(node -e '
    const { readFileSync } = require("fs");
    const fixed = [...readFileSync("src/lib/shortlinks.js", "utf8").matchAll(/slug: .([a-z0-9-]+)/g)].map((m) => m[1]);
    const made = JSON.parse(readFileSync("src/lib/shortlinks.json", "utf8")).map((l) => l.slug);
    console.log([...fixed, ...made].join(" "));
  ')
  for slug in $slugs; do
    grep -q "Taking you to the" "build/$slug.html" 2>/dev/null || failed+=("short link /$slug is not a redirect page")
  done
  for file in index.html 404.html sitemap.xml sponsor.pdf; do
    [ -s "build/$file" ] || failed+=("build/$file is missing")
  done
fi

if [ ${#failed[@]} -gt 0 ]; then
  printf 'FAILED: %s\n' "${failed[@]}" >&2
  exit 1
fi
echo "All checks passed"
