<script>
	import { onMount } from 'svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { track } from '$lib/analytics.js';
	import { site } from '$lib/seo.js';
	import { speakers } from '$lib/speakers2027.js';

	const TICKETS_URL = 'https://am.ticketmaster.com/purdue/buy/ism/VEVEWFBVMjc=';
	const DETAILS_URL = 'https://convocations.purdue.edu/event/tedxpurdue-unseen/';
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
		? 'Six talks, up to 18 minutes each'
		: 'Speakers revealed Jan 25 to 30';

	/** Days until the event, or null until the browser has worked it out. @type {number | null} */
	let days = $state(null);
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
		// Calendar days in West Lafayette, whatever the visitor's own time zone. Counted here
		// because the page is prerendered and a build-time number would go stale.
		const today = new Date().toLocaleDateString('en-CA', {
			timeZone: 'America/Indiana/Indianapolis'
		});
		days = Math.round((Date.parse('2027-02-27') - Date.parse(today)) / 864e5);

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
				<span>x = independently organized TED event</span>
			</div>
			<div>
				<h1>Unseen</h1>
				<p class="tagline">The work nobody claps for.</p>
			</div>
			<div>
				<div class="facts">
					<p>Saturday, February 27, 2027</p>
					<p>2:00 PM</p>
					<p class="where">Loeb Playhouse, West Lafayette</p>
				</div>
				<div class="buy">
					<a
						{...tickets}
						class="btn btn--primary"
						bind:this={heroButton}
						onclick={(event) => {
							torn = true;
							countClick(event);
						}}>Get tickets</a
					>
					<p class="price"><b>$12 to $17</b> <span>General admission</span></p>
				</div>
			</div>
		</div>
		<div class="stub" class:torn>
			<p class="admit-one">Admit <br />one</p>
			<!-- Blank lines hold the space until the number is known, and once the event is over. -->
			<p class="days">
				{#if days === 0}
					<b class="today">Today</b>
				{:else if days !== null && days > 0}
					<b>{days}</b> <span>{days === 1 ? 'day' : 'days'} left</span>
				{:else}
					<b>&nbsp;</b> <span>&nbsp;</span>
				{/if}
			</p>
		</div>
	</div>
	<a class="link details" href={DETAILS_URL} {...external}>Event details on Purdue Convocations</a>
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

<section class="know" aria-label="Before you come">
	<div>
		<h2>Parking</h2>
		<p>Grant Street Garage</p>
	</div>
	<div>
		<h2>Accessibility</h2>
		<p>Choose "Show accessible tickets" at checkout.<br />No elevators to the balconies.</p>
	</div>
	<div>
		<h2>Groups of 15+</h2>
		<a
			class="link discount"
			href={GROUPS_URL}
			{...external}
			aria-label="Get a discount for groups of 15 or more">Get a discount</a
		>
	</div>
	<a {...tickets} class="btn btn--primary" bind:this={lastButton}>Get tickets</a>
</section>

<div class="bar" class:on={showBar}>
	<p>Sat, Feb 27 · 2 PM<br />$12 to $17</p>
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
		grid-template-columns: minmax(0, 1fr) clamp(200px, 21vw, 280px);
	}

	.pass,
	.stub {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		background: var(--text);
		color: var(--bg);
		mask-composite: intersect;
	}

	/* Real holes: half of each perforation is cut from either side of the tear
	   line, plus one larger notch at each end of it. */
	.pass {
		padding: 40px var(--space-7);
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

	.brand span {
		font-size: 13px;
		color: var(--border-strong);
	}

	h1 {
		margin: 36px 0 0 -0.05em; /* optical: lines the U up with the copy below */
		font-size: clamp(92px, 17.2vw, 252px);
		line-height: 0.8;
		letter-spacing: -0.055em;
	}

	.tagline {
		margin-top: 28px;
		font-size: clamp(18px, 1.9vw, 26px);
		letter-spacing: -0.01em;
	}

	.facts {
		display: grid;
		grid-template-columns: 1.5fr 0.8fr 1.5fr;
		gap: var(--space-5);
		margin: var(--space-6) 0 28px;
		padding-top: 20px;
		border-top: 1px solid var(--text-muted);
	}

	.facts p {
		font-size: 20px;
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.01em;
	}

	.buy {
		display: flex;
		align-items: center;
		gap: var(--space-5);
	}

	.buy .btn {
		padding: 20px 52px;
		font-size: 17px;
	}

	/* The site's black hover would vanish on the black ticket. */
	@media (hover: hover) {
		.buy .btn:hover {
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

	.price b {
		display: block;
		font-size: 24px;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.price span {
		font-size: 14px;
		color: var(--border-strong);
	}

	.admit-one {
		font-size: 34px;
		font-weight: 700;
		line-height: 0.98;
		letter-spacing: -0.03em;
	}

	.days b {
		display: block;
		margin: 0 0 var(--space-4) -0.04em;
		font-size: clamp(96px, 10.5vw, 148px);
		line-height: 0.8;
		letter-spacing: -0.06em;
	}

	/* A word, so it needs a size that fits the stub. */
	.days .today {
		margin-bottom: 0;
		font-size: clamp(52px, 5.4vw, 72px);
	}

	.days span {
		font-size: 20px;
		font-weight: 700;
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

	.details {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-top: var(--space-3);
	}

	/* Decoration only: it runs beside the link, which the browser follows at once. */
	@media (prefers-reduced-motion: no-preference) {
		.torn {
			animation: tear 0.4s cubic-bezier(0.3, 0, 0.2, 1) forwards;
		}
	}

	@keyframes tear {
		25% {
			transform: translate(2px, 0) rotate(1.6deg);
		}
		65% {
			transform: translate(24px, 8px) rotate(5deg);
		}
		100% {
			transform: translate(16px, 6px) rotate(3deg);
		}
	}

	@keyframes tear-down {
		25% {
			transform: translate(0, 2px) rotate(-1deg);
		}
		65% {
			transform: translate(0, 14px) rotate(-3deg);
		}
		100% {
			transform: translate(0, 9px) rotate(-1.6deg);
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

	/* ---- Practical facts and the last button, in one row ---- */
	.know {
		display: grid;
		grid-template-columns: 1fr 1.5fr 1fr auto;
		align-items: start;
		gap: var(--space-6);
		margin: 0 var(--gutter);
		padding: var(--space-5) 0 var(--space-7);
		border-top: 2px solid var(--text);
	}

	.know h2 {
		font-size: 17px;
		letter-spacing: -0.01em;
	}

	.know p {
		margin-top: var(--space-1);
		font-size: 15px;
		line-height: 1.5;
		color: var(--text-dim);
	}

	/* A 44px tap target that takes up no more room than the text. */
	.discount {
		display: inline-block;
		margin: -10px 0;
		padding: 14px 0;
		font-size: 15px;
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

		.know {
			grid-template-columns: 1fr 1.4fr 1fr;
		}

		.know .btn {
			grid-column: 1 / -1;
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

		.brand span {
			font-size: 12px;
		}

		h1 {
			margin-top: var(--space-5);
			font-size: 23.4vw;
		}

		.tagline {
			margin-top: 18px;
			font-size: 18px;
		}

		.facts {
			margin: 18px 0;
			padding-top: 14px;
		}

		.buy {
			flex-direction: column-reverse;
			align-items: stretch;
			gap: 14px;
			text-align: center;
		}

		.price {
			display: flex;
			align-items: baseline;
			gap: 10px;
		}

		.price b {
			font-size: 22px;
		}

		.admit-one {
			font-size: 22px;
		}

		.admit-one br {
			display: none;
		}

		.days {
			display: flex;
			align-items: center;
			gap: 10px;
		}

		.days b,
		.days .today {
			margin: 0;
			font-size: 48px;
		}

		.days span {
			font-size: 16px;
		}

		.details {
			margin-top: var(--space-2);
		}

		.speakers {
			padding: var(--space-6) var(--space-4) var(--space-7);
		}

		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5) var(--space-3);
		}

		.know {
			grid-template-columns: minmax(0, 1fr);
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

	@media (max-width: 380px) {
		.facts {
			column-gap: var(--space-3);
		}

		.facts p {
			font-size: 15px;
		}
	}
</style>
