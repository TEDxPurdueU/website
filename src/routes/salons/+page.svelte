<script>
	import { onMount } from 'svelte';
	import Placeholder from '$lib/components/Placeholder.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { salons } from '$lib/salons.js';

	const description =
		'Salons are free events hosted throughout the year aimed at community engagement and bonding.';
	const tz = 'America/Indiana/Indianapolis';

	// Prerendered at build time, then re-split in the browser so a salon that
	// has ended moves to Past without waiting for a redeploy.
	let now = $state(new Date());
	// Previews and local dev can show salons that have not reached `publishAt`.
	let previewHost = $state(false);
	let showScheduled = $state(false);
	onMount(() => {
		now = new Date();
		previewHost = location.hostname === 'localhost' || location.hostname.endsWith('.vercel.app');
	});

	// Local wall-clock strings sort correctly as plain text, so compare against
	// "now" expressed in Purdue time.
	const stamp = $derived(now.toLocaleString('sv-SE', { timeZone: tz }).replace(' ', 'T').slice(0, 16));
	const scheduled = $derived(salons.filter((s) => s.publishAt && s.publishAt > stamp));
	const shown = $derived(showScheduled ? salons : salons.filter((s) => !scheduled.includes(s)));
	const upcoming = $derived(
		shown.filter((s) => s.end >= stamp).sort((a, b) => a.start.localeCompare(b.start))
	);
	const past = $derived(
		shown.filter((s) => s.end < stamp).sort((a, b) => b.start.localeCompare(a.start))
	);

	/** @param {string} local e.g. 2026-10-17T12:00 */
	const asDate = (local) => new Date(`${local}:00Z`);
	/** @param {string} local */
	const day = (local) =>
		asDate(local)
			.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
			.replace(',', '')
			.toUpperCase();
	/** @param {string} local */
	const time = (local) =>
		asDate(local).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
	/** @param {string} local */
	const longDay = (local) =>
		asDate(local).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
	/** @param {string} local */
	const compact = (local) => local.replace(/[-:]/g, '') + '00';

	/** @param {(typeof salons)[number]} s */
	function calendarUrl(s) {
		const q = new URLSearchParams({
			action: 'TEMPLATE',
			text: s.title,
			details: s.blurb,
			dates: `${compact(s.start)}/${compact(s.end)}`,
			ctz: tz
		});
		return `https://calendar.google.com/calendar/render?${q}`;
	}

	let copied = $state('');
	/** @param {(typeof salons)[number]} s */
	async function share(s) {
		const url = `${location.origin}/salons#${s.slug}`;
		try {
			if (navigator.share) {
				await navigator.share({ title: s.title, text: s.blurb, url });
			} else {
				await navigator.clipboard.writeText(url);
				copied = s.slug;
				setTimeout(() => (copied = ''), 2000);
			}
		} catch {
			// Share sheet dismissed, or clipboard blocked: nothing to do.
		}
	}
</script>

<Seo
	title="Salons | TEDxPurdueU"
	{description}
	path="/salons"
	image="/img/salon.webp"
	imageAlt="A TEDxPurdueU Salon discussion in progress"
/>

<section class="hero section--ruled">
	<div class="hero-copy">
		<h1 class="page-title">Salons</h1>
		<p class="lede">
			Our mini-events. One idea, one small room, one long conversation — usually a short talk or a
			TED screening, then discussion over food. Free, open to everyone at Purdue, no ticket needed.
		</p>
	</div>
	<div class="hero-media">
		<Placeholder ratio="4/3" src="/img/salon.webp" label="A salon in session" />
	</div>
</section>

<section class="sec">
	<div class="wrap">
		<h2 class="list-heading">Upcoming</h2>
		{#if previewHost && scheduled.length}
			<div class="preview-bar">
				<p>
					Preview only: {scheduled.length}
					{scheduled.length === 1 ? 'event is' : 'events are'} hidden until go-live.
				</p>
				<button class="btn btn--outline" type="button" onclick={() => (showScheduled = !showScheduled)}>
					{showScheduled ? 'Hide scheduled' : 'Show scheduled'}
				</button>
			</div>
		{/if}
		{#if upcoming.length}
			<div class="events">
				{#each upcoming as s (s.slug)}
					<article class="event" id={s.slug}>
						<div class="portrait">
							<Placeholder ratio="4/5" src={s.image ?? undefined} alt={s.imageAlt} label="Portrait image" />
						</div>
						<div class="info">
							<div class="when">
								<span class="date">{day(s.start)}</span>
								<span class="time">{time(s.start)}</span>
								{#if s.publishAt && scheduled.includes(s)}
									<span class="sched">Goes live {longDay(s.publishAt)}, {time(s.publishAt)} ET</span>
								{/if}
							</div>
							<h3 class="event-title">{s.title}</h3>
							{#if s.collab}
								<dl class="meta">
									<dt>Hosted with</dt>
									<dd>{s.collab}</dd>
								</dl>
							{/if}
							<p class="blurb">{s.blurb}</p>
							<div class="actions">
								{#if s.rsvp}
									<a class="btn btn--primary" href={s.rsvp}>RSVP</a>
								{/if}
								<a
									class="icon-btn"
									href={calendarUrl(s)}
									target="_blank"
									rel="noopener"
									aria-label="Add {s.title} to calendar"
									title="Add to calendar"
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<rect x="3" y="5" width="18" height="16" rx="1" />
										<path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
									</svg>
								</a>
								<button
									class="icon-btn"
									type="button"
									onclick={() => share(s)}
									aria-label="Share {s.title}"
									title={copied === s.slug ? 'Link copied' : 'Share this event'}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7" />
									</svg>
								</button>
								{#if copied === s.slug}<span class="copied" role="status">Link copied</span>{/if}
							</div>
						</div>
					</article>
				{/each}
			</div>
		{:else}
			<p class="body-text">No salons scheduled right now. Check back soon.</p>
		{/if}
	</div>
</section>

{#if past.length}
	<section class="sec sec--past">
		<div class="wrap">
			<h2 class="list-heading">Past</h2>
			<div class="grid">
				{#each past as s (s.slug)}
					<article class="card">
						<Placeholder ratio="4/5" src={s.image ?? undefined} alt={s.imageAlt} label="Portrait image" />
						<span class="label">{longDay(s.start)}</span>
						<h3 class="card-title">{s.title}</h3>
						{#if s.collab}<p class="body-text">With {s.collab}</p>{/if}
					</article>
				{/each}
			</div>
		</div>
	</section>
{/if}

<style>
	.hero {
		padding: var(--hero-top) var(--gutter) var(--section-y);
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
		gap: var(--space-7);
		align-items: center;
	}

	.hero-copy {
		display: flex;
		flex-direction: column;
		gap: var(--stack);
		min-width: 0;
	}

	.hero-media {
		min-width: 0;
	}

	.sec {
		padding: var(--section-y) var(--gutter);
	}

	.sec--past {
		border-top: 1px solid var(--rule);
	}

	.wrap {
		display: flex;
		flex-direction: column;
		gap: var(--title-gap);
	}

	.list-heading {
		font-size: var(--title-size);
		letter-spacing: -0.02em;
	}

	.events {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
	}

	.event {
		display: flex;
		flex-wrap: wrap;
		gap: clamp(24px, 4vw, 56px);
		align-items: flex-start;
		padding-bottom: var(--space-7);
		border-bottom: 1px solid var(--rule);
		scroll-margin-top: 24px;
	}

	.event:last-child {
		border-bottom: 0;
		padding-bottom: 0;
	}

	.portrait {
		flex: 0 1 280px;
		width: 280px;
		max-width: 100%;
	}

	.info {
		flex: 1 1 360px;
		min-width: 0;
		max-width: 620px;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.when {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		align-items: center;
	}

	.date {
		background: var(--red);
		color: var(--bg);
		font-weight: 700;
		font-size: 13px;
		letter-spacing: 0.06em;
		padding: var(--space-2) var(--space-3);
	}

	.time {
		font-weight: 700;
		font-size: 15px;
	}

	.sched {
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--red);
	}

	.preview-bar {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
		align-items: center;
		justify-content: space-between;
		padding: var(--space-4);
		border: 1px dashed var(--text-dim);
		font-size: 15px;
	}

	.preview-bar p {
		margin: 0;
	}

	.event-title {
		font-size: clamp(28px, 4vw, 44px);
		line-height: 1.05;
		letter-spacing: -0.02em;
	}

	.blurb {
		font-size: 19px;
		line-height: 1.6;
		color: var(--text-muted);
	}

	.meta {
		margin: 0;
		display: flex;
		gap: 16px;
		font-size: 16px;
		border-top: 1px solid var(--rule);
		padding-top: var(--space-4);
	}

	.meta dt {
		color: var(--text-dim);
		min-width: 110px;
	}

	.meta dd {
		margin: 0;
		font-weight: 700;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
	}

	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 50px;
		height: 50px;
		border: 2px solid var(--text);
		background: none;
		color: var(--text);
		cursor: pointer;
		padding: 0;
		transition:
			border-color 0.15s ease,
			color 0.15s ease;
	}

	.icon-btn:hover {
		border-color: var(--red);
		color: var(--red);
	}

	.icon-btn svg {
		width: 22px;
		height: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.copied {
		font-size: 14px;
		color: var(--text-dim);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
		gap: var(--card-gap);
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.card-title {
		font-size: 20px;
		line-height: 1.15;
	}
</style>
