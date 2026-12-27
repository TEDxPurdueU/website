# TEDxPurdueU website

Static SvelteKit site, fully prerendered via `@sveltejs/adapter-static`. No
server runtime. Staying host-agnostic is deliberate — this project has already
been moved once, and the build should not need changing to move again.

## Before a PR
`bash scripts/check.sh` (about 10 s) must pass: 0 svelte-check errors and warnings, a clean build, and
every short link built as a redirect page. The Stop hook runs it in cloud sessions, and
`.claude/skills/verify/SKILL.md` shows how to see a change working. `.claude/settings.json`,
`.claude/hooks/` and `scripts/check.sh` are the checks themselves, so Claude leaves them alone; if a
check looks wrong, say so.

## Short links
One `[slug=shortlink]` route serves every short link as a redirect page (a real server redirect
would skip the page, and then PostHog could not count the visit). They are printed on flyers and
QR codes, so a broken one cannot be fixed after the fact.
Most live in `src/lib/shortlinks.json`, which the "New short link" form on `/links` edits through
`api/shortlinks.js`, a Vercel Function that commits to GitHub (needs `GITHUB_TOKEN` in Vercel; see
the header of that file). It is the only non-static part of the site and is optional: on another
host the form just reports that it cannot be reached.

## Photos
Raw camera files live in `_originals/` (gitignored, ~400MB, so not in a fresh clone or a cloud
session: `npm run images` and `npm run headshots` only run where it exists). Adding a photo is:
drop it in `_originals/`, run `npm run images`, commit. That script wipes `static/img/` and
generates `src/lib/gallery.js`, so never hand-edit either.

Team headshots are separate: originals go in `_originals/team/<slug>.jpg` and
`npm run headshots` writes one 600px square WebP per person to `static/headshots/`.
They are not part of `npm run images` because that script wipes `static/img/`
on every run. After adding one, point the matching row in `src/lib/team.js` at
`/headshots/<slug>.webp`; rows left at `photo: null` render the hatched placeholder.

The 2026 Student Speaker Competition talk photos live in `static/talks/` (portrait crops
of the YouTube thumbnails, listed in `src/routes/speakers/+page.svelte`). No script
makes them, and they sit outside `static/img/` so `npm run images` does not wipe them.

## Unseen 2027 speakers
`src/lib/speakers2027.js` feeds the six tiles on `/2027-event`. This repo is public, so no
speaker's name, photo or identifying detail may land in it (code, comments, commits, branches or PRs)
before their reveal day (Jan 25 to 30, 2027). Until then an entry has only a `clue`. To reveal one,
edit that entry only: add `name`, plus `line` (one short descriptor) and `photo` if we have them.
Photos go in `static/speakers/<slug>.webp`, portrait 4:5, added by hand (no `_originals/` script makes
or wipes them); without one the tile shows initials. The heading is just "Speakers". They are revealed one by one,
starting from the last tile (order and clues still to be confirmed by the team).

## Deploy Configuration (configured by /setup-deploy)
- Platform: Vercel
- Production URL: https://tedxpurdueu.org
- Vercel project: tedx-website (scope `ion05s-projects`, id `prj_wC7GShhNISpgq1qPLcNySNlqKW3o`)
- Deploy workflow: auto-deploy on push to main (Vercel git integration)
- Deploy status command: `npx vercel ls tedx-website --scope ion05s-projects`
- Merge method: rebase (Aayan's rule; no squash, no merge commits)
- Project type: static web app
- Post-deploy health check: `curl -sf https://tedxpurdueu.org -o /dev/null -w '%{http_code}'` → expect 200

### Custom deploy hooks
- Pre-merge: `bash scripts/check.sh`
- Deploy trigger: automatic on push to main
- Deploy status: poll production URL
- Health check: https://tedxpurdueu.org (also verify https://www.tedxpurdueu.org)

### DNS
Registrar and DNS are GoDaddy; nameservers stay at GoDaddy (not delegated to Vercel).
Apex is a single `A @ → 76.76.21.21`; `www` is a CNAME to the apex. If parked or
forwarding records reappear, they round-robin traffic away from Vercel and break
certificate issuance.

### Notes
- `vercel.json` sets `framework: null` on purpose. Vercel's SvelteKit preset expects
  `.vercel/output` from `adapter-vercel`; this build emits `build/`, so the preset is off.
- The dashboard still shows "SvelteKit" as the detected preset — `vercel.json` overrides it at build time.

## Design decisions
While implementing something, keep a running list of the taste and design decisions you run into that weren't in my prompt. Output them for me at the end, along with the other options you considered for each one.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
- Author a backlog-ready spec/issue → invoke /spec
