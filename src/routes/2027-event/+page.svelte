<script>
	import { onMount } from 'svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Ticket from '$lib/components/Ticket.svelte';
	import { site } from '$lib/seo.js';
	import { speakers } from '$lib/speakers2027.js';
	import { TICKETS_URL, tickets } from '$lib/tickets.js';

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

	let showBar = $state(false);

	/** @type {HTMLAnchorElement | undefined} */
	let heroButton = $state();

	/** @param {string} name */
	function initials(name) {
		const words = name.trim().split(/\s+/);
		return words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '');
	}

	onMount(() => {
		// The phone bar shows once the ticket's own button has scrolled out of view.
		const observer = new IntersectionObserver(([entry]) => {
			showBar = !entry.isIntersecting;
		});
		if (heroButton) observer.observe(heroButton);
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
	<Ticket bind:button={heroButton} />
</section>

<section class="speakers" aria-labelledby="speakers-title">
	<h2 id="speakers-title">Speakers</h2>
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

<div class="bar" class:on={showBar}>
	<p>Sat, Feb 27 · 2 PM</p>
	<a {...tickets} class="btn btn--primary">Get tickets</a>
</div>

<style>
	/* ---- The ticket (markup and styles: Ticket.svelte) ---- */
	.admit {
		padding: var(--space-6) var(--gutter) var(--space-5);
		overflow-x: clip; /* the torn stub swings past the edge */
	}

	/* A tap on a phone leaves :hover stuck, so the bar's button stays red there. */
	@media (hover: none) {
		.btn--primary:hover {
			background: var(--red);
			border-color: transparent;
			color: var(--bg);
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

	.bar {
		display: none;
	}

	@media (max-width: 1000px) {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Phones: the ticket's stub moves under it (see Ticket.svelte). */
	@media (max-width: 720px) {
		.admit {
			padding: var(--space-4) var(--space-4) var(--space-3);
		}

		.speakers {
			padding: var(--space-6) var(--space-4) var(--space-7);
		}

		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5) var(--space-3);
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
</style>
