<script>
	import { onMount } from 'svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { track } from '$lib/analytics.js';
	import { site } from '$lib/seo.js';
	import { speakers } from '$lib/speakers2027.js';

	const TICKETS_URL = 'https://am.ticketmaster.com/purdue/buy/ism/VEVEWFBVMjc=';
	const GROUPS_URL = 'https://convocations.purdue.edu/group-sales';

	const description =
		"TEDxPurdueU: Unseen 2027 will be held on 27th February at Loeb Playhouse. We'll be exploring ideas and recognizing speakers usually not in the spotlight.";

	const eventStructuredData = {
		'@type': 'Event',
		'@id': `${site.url}/2027-event#event`,
		name: 'TEDxPurdueU: Unseen 2027',
		description,
		url: `${site.url}/2027-event`,
		startDate: '2027-02-27T14:00:00-05:00',
		eventStatus: 'https://schema.org/EventScheduled',
		eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
		image: [`${site.url}/img/conference-group.webp`, `${site.url}/img/stage-group.webp`],
		location: {
			'@type': 'Place',
			name: 'Loeb Playhouse',
			address: {
				'@type': 'PostalAddress',
				streetAddress: '128 Memorial Mall',
				addressLocality: 'West Lafayette',
				addressRegion: 'IN',
				postalCode: '47907',
				addressCountry: 'US'
			}
		},
		organizer: { '@id': `${site.url}/#organization` },
		offers: {
			'@type': 'AggregateOffer',
			lowPrice: '12',
			highPrice: '17',
			priceCurrency: 'USD',
			url: TICKETS_URL
		}
	};

	const external = { target: '_blank', rel: 'noopener noreferrer' };
	const tickets = { ...external, href: TICKETS_URL, onclick: countClick, onauxclick: countClick };

	const speakersTitle = speakers.every((speaker) => speaker.name)
		? 'Six speakers, one afternoon'
		: 'Speakers revealed Jan 25 to 30';

	let torn = $state(false);
	let showBar = $state(false);

	/** @type {HTMLAnchorElement} */
	let heroButton;
	/** @type {HTMLAnchorElement} */
	let lastButton;

	/**
	 * The layout only counts links to forms, so ticket clicks are counted here
	 * under the same event name. Middle-click arrives as `auxclick`.
	 *
	 * @param {MouseEvent} event
	 */
	function countClick(event) {
		if (event.button > 1) return;
		track('outbound_click', { destination: TICKETS_URL }, true);
	}

	/** @param {string} name */
	function initials(name) {
		const words = name.trim().split(/\s+/);
		return words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '');
	}

	onMount(() => {
		// The phone bar shows only while neither of the page's own ticket buttons does.
		const visible = new Set([heroButton]);
		const observer = new IntersectionObserver((entries) => {
			for (const { target, isIntersecting } of entries) {
				const button = /** @type {HTMLAnchorElement} */ (target);
				if (isIntersecting) visible.add(button);
				else visible.delete(button);
			}
			showBar = visible.size === 0;
		});
		observer.observe(heroButton);
		observer.observe(lastButton);
		return () => observer.disconnect();
	});
</script>

<Seo
	title="Unseen 2027 Conference | TEDxPurdueU"
	{description}
	path="/2027-event"
	image="/img/stage-group.webp"
	imageAlt="The TEDxPurdueU team gathered on stage at Loeb Playhouse"
	structuredData={eventStructuredData}
/>

<section class="admit" aria-label="Ticket">
	<div class="ticket">
		<div class="pass">
			<div class="brand">
				<img src="/logo-light.png" alt="TEDxPurdueU" width="1275" height="151" />
			</div>
			<h1>Unseen</h1>
			<div class="facts">
				<p>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<rect x="3.5" y="5" width="17" height="15.5" />
						<path d="M3.5 10h17M8 3v4M16 3v4" />
					</svg>
					Saturday, February 27, 2027
				</p>
				<p>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="12" cy="12" r="8.5" />
						<path d="M12 7v5l3.5 2" />
					</svg>
					2:00 PM
				</p>
				<p class="where">
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
						<circle cx="12" cy="9.8" r="2.6" />
					</svg>
					Loeb Playhouse, West Lafayette
				</p>
			</div>
		</div>
		<div class="stub" class:torn onanimationend={() => (torn = false)}>
			<p class="admit-one">Admit <br />one</p>
			<div class="buy">
				<p class="from">From $12</p>
				<a
					{...tickets}
					class="btn btn--primary"
					bind:this={heroButton}
					onclick={(event) => {
						torn = true;
						countClick(event);
					}}>Get tickets</a
				>
			</div>
		</div>
	</div>
</section>

<section class="speakers" aria-labelledby="speakers-title">
	<h2 id="speakers-title">{speakersTitle}</h2>
	<ul>
		{#each speakers as { clue, name, line, photo }, i (clue)}
			<li>
				<div class="tile" aria-hidden="true">
					{#if name && photo}
						<img src={photo} alt="" loading="lazy" />
					{:else if name}
						<span class="initials">{initials(name)}</span>
					{:else}
						<span class="number">{i + 1}</span>
					{/if}
				</div>
				<h3>{name ?? clue}</h3>
				{#if name && line}<p>{line}</p>{/if}
			</li>
		{/each}
	</ul>
</section>

<section class="know" aria-label="Group tickets">
	<a class="link discount" href={GROUPS_URL} {...external}>Groups of 10 or more get a discount</a>
	<a {...tickets} class="btn btn--primary" bind:this={lastButton}>Get tickets</a>
</section>

<div class="bar" class:on={showBar}>
	<p>Sat, Feb 27 · 2 PM<br />From $12</p>
	<a {...tickets} class="btn btn--primary">Get tickets</a>
</div>

<style>
	/* ---- The ticket ---- */
	.admit {
		padding: var(--space-6) var(--gutter) var(--space-5);
		overflow-x: clip; /* the torn stub swings past the edge */
	}

	.ticket {
		display: grid;
		grid-template-columns: minmax(0, 1fr) clamp(240px, 22vw, 300px);
	}

	.pass,
	.stub {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--space-5);
		background: var(--text);
		color: var(--bg);
		mask-composite: intersect;
	}

	/* Real holes: half of each perforation is cut from either side of the tear
	   line, plus one larger notch at each end of it. */
	.pass {
		padding: 40px var(--space-6) 40px var(--space-7);
		mask-image:
			radial-gradient(circle 4px at 100% 50%, #0000 96%, #000),
			radial-gradient(circle 16px at 100% 0, #0000 98%, #000),
			radial-gradient(circle 16px at 100% 100%, #0000 98%, #000);
		mask-size: 100% 18px, 100% 100%, 100% 100%;
		mask-repeat: round;
	}

	.stub {
		padding: 40px var(--space-6);
		transform-origin: 0 100%;
		mask-image:
			radial-gradient(circle 4px at 0 50%, #0000 96%, #000),
			radial-gradient(circle 16px at 0 0, #0000 98%, #000),
			radial-gradient(circle 16px at 0 100%, #0000 98%, #000);
		mask-size: 100% 18px, 100% 100%, 100% 100%;
		mask-repeat: round;
	}

	.ticket :focus-visible {
		outline-color: var(--bg);
	}

	.brand {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
	}

	.brand img {
		display: block;
		width: auto;
		height: 22px;
	}

	h1 {
		margin: 0 0 0 -0.05em; /* optical: lines the U up with the copy below */
		font-size: clamp(92px, 17.2vw, 252px);
		line-height: 0.8;
		letter-spacing: -0.055em;
	}

	.facts {
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr);
		gap: var(--space-5);
		margin: 0;
		padding-top: 20px;
		border-top: 1px solid var(--text-muted);
	}

	.facts p {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: clamp(17px, 1.4vw, 20px);
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.01em;
	}

	/* Square ends and corners, to match the rest of the site. */
	.facts svg {
		flex: none;
		width: 22px;
		height: 22px;
		fill: none;
		stroke: var(--red);
		stroke-width: 1.75;
		stroke-linecap: square;
		stroke-linejoin: miter;
	}

	.buy {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.from {
		font-size: 17px;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.stub .btn {
		display: block;
		padding: 18px 12px;
		font-size: 15px;
		text-align: center;
		white-space: nowrap;
	}

	/* The site's black hover would vanish on the black ticket. */
	@media (hover: hover) {
		.stub .btn:hover {
			background: var(--bg);
			border-color: var(--bg);
			color: var(--text);
		}
	}

	/* A tap on a phone leaves :hover stuck, so the buttons stay red there. */
	@media (hover: none) {
		.btn--primary:hover {
			background: var(--red);
			border-color: transparent;
			color: var(--bg);
		}
	}

	.admit-one {
		font-size: 34px;
		font-weight: 700;
		line-height: 0.98;
		letter-spacing: -0.03em;
	}

	.link {
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
		text-decoration-color: var(--red);
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}

	.link:hover {
		color: var(--text);
	}

	/* Decoration only: it runs beside the link, which the browser follows at once.
	   The button sits on the stub, so the stub swings back to rest when it is done. */
	@media (prefers-reduced-motion: no-preference) {
		.torn {
			animation: tear 0.6s cubic-bezier(0.3, 0, 0.2, 1);
		}
	}

	@keyframes tear {
		30% {
			transform: translate(2px, 0) rotate(1.6deg);
		}
		60% {
			transform: translate(24px, 8px) rotate(5deg);
		}
	}

	@keyframes tear-down {
		30% {
			transform: translate(0, 2px) rotate(-1deg);
		}
		60% {
			transform: translate(0, 14px) rotate(-3deg);
		}
	}

	/* ---- Speakers: all six at once ---- */
	.speakers {
		padding: var(--space-7) var(--gutter);
	}

	.speakers h2 {
		margin-bottom: var(--space-5);
		font-size: clamp(30px, 3.4vw, 46px);
		line-height: 1.04;
		letter-spacing: -0.03em;
		text-wrap: balance;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: var(--space-6) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tile {
		display: flex;
		align-items: flex-end;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: var(--text);
		color: var(--bg);
		container-type: inline-size;
	}

	.tile img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center top;
	}

	.tile span {
		padding: 0 0 7cqw 6cqw;
		font-weight: 700;
		line-height: 0.74;
	}

	.number {
		font-size: 96cqw;
		letter-spacing: -0.06em;
	}

	.initials {
		font-size: 52cqw;
		letter-spacing: -0.05em;
	}

	h3 {
		margin-top: 14px;
		font-size: 18px;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	li p {
		margin-top: var(--space-1);
		font-size: 14px;
		line-height: 1.4;
		color: var(--text-dim);
		text-wrap: pretty;
	}

	/* ---- The group line and the last button, in one row ---- */
	.know {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-6);
		margin: 0 var(--gutter);
		padding: var(--space-5) 0 var(--space-7);
		border-top: 2px solid var(--text);
	}

	/* A 44px tap target that takes up no more room than the text. */
	.discount {
		display: inline-block;
		margin: -10px 0;
		padding: 14px 0;
		font-size: 17px;
	}

	.know .btn {
		padding: 18px 40px;
		font-size: 16px;
		text-align: center;
	}

	.bar {
		display: none;
	}

	@media (max-width: 1000px) {
		.pass {
			padding: var(--space-6);
		}

		.stub {
			padding: var(--space-6) var(--space-5);
		}

		h1 {
			font-size: 15.6vw;
		}

		.facts {
			grid-template-columns: 1fr auto;
			gap: var(--space-3) 20px;
		}

		.facts p {
			font-size: 17px;
		}

		.where {
			grid-column: 1 / -1;
		}

		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Phones: the stub moves under the ticket, so the tear line turns sideways. */
	@media (max-width: 720px) {
		.admit {
			padding: var(--space-4) var(--space-4) var(--space-3);
		}

		.ticket {
			grid-template-columns: minmax(0, 1fr);
		}

		.pass {
			padding: 20px 20px var(--space-5);
			mask-image:
				radial-gradient(circle 4px at 50% 100%, #0000 96%, #000),
				radial-gradient(circle 15px at 0 100%, #0000 98%, #000),
				radial-gradient(circle 15px at 100% 100%, #0000 98%, #000);
			mask-size: 18px 100%, 100% 100%, 100% 100%;
		}

		.stub {
			flex-direction: row;
			align-items: center;
			padding: 20px;
			transform-origin: 100% 0;
			mask-image:
				radial-gradient(circle 4px at 50% 0, #0000 96%, #000),
				radial-gradient(circle 15px at 0 0, #0000 98%, #000),
				radial-gradient(circle 15px at 100% 0, #0000 98%, #000);
			mask-size: 18px 100%, 100% 100%, 100% 100%;
		}

		.torn {
			animation-name: tear-down;
		}

		.brand img {
			height: 16px;
		}

		h1 {
			font-size: 23.4vw;
		}

		.facts {
			padding-top: 14px;
		}

		.admit-one {
			font-size: 22px;
		}

		.buy {
			text-align: center;
		}

		.from {
			font-size: 15px;
		}

		.stub .btn {
			padding: 14px 16px;
			font-size: 14px;
		}

		.speakers {
			padding: var(--space-6) var(--space-4) var(--space-7);
		}

		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5) var(--space-3);
		}

		.know {
			flex-direction: column;
			align-items: stretch;
			gap: var(--space-4);
			margin: 0 var(--space-4);
		}

		.know .btn {
			margin-top: var(--space-3);
		}

		.bar {
			position: fixed;
			inset: auto 0 0;
			z-index: 30; /* under the open phone menu (40) */
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--space-3);
			padding: 10px var(--space-4) calc(10px + env(safe-area-inset-bottom));
			background: var(--bg);
			border-top: 1px solid var(--text);
			transform: translateY(105%);
			visibility: hidden; /* also keeps it out of the tab order */
			transition:
				transform 0.2s ease,
				visibility 0.2s;
		}

		.on {
			transform: none;
			visibility: visible;
		}

		.bar p {
			font-size: 14px;
			font-weight: 700;
			line-height: 1.35;
		}

		.bar .btn {
			padding: 14px 18px;
			white-space: nowrap;
		}

		/* The bar covers the bottom of the window: leave the footer room under it, and
		   stop it hiding a link reached with Tab. Only while this page is showing. */
		:global(body):has(.bar) {
			padding-bottom: calc(70px + env(safe-area-inset-bottom));
		}

		:global(html):has(.bar) {
			scroll-padding-bottom: 80px;
		}
	}

	@media (max-width: 520px) {
		.facts {
			grid-template-columns: minmax(0, 1fr);
		}

		.where {
			grid-column: auto;
		}
	}

	@media (max-width: 380px) {
		.facts {
			column-gap: var(--space-3);
		}

		.facts p {
			font-size: 15px;
		}
	}
</style>
