<script>
	import { tickets, countClick } from '$lib/tickets.js';

	/**
	 * The Unseen 2027 ticket: the event page's hero and the homepage's.
	 *
	 * `as` is the tag of the big word ("h1" on the event page, "p" where the page
	 * already has its own h1). `eyebrow` is an optional label beside the logo, and
	 * `href` turns the word into a link to the event page. `button` hands the
	 * Get tickets link back, so the event page can show its phone bar once the
	 * button has scrolled away.
	 *
	 * @type {{ as?: 'h1' | 'p', eyebrow?: string, href?: string, button?: HTMLAnchorElement | undefined }}
	 */
	let { as = 'h1', eyebrow, href, button = $bindable() } = $props();

	let torn = $state(false);
</script>

<div class="ticket">
	<div class="pass">
		<div class="brand">
			<img src="/logo-light.png" alt="TEDxPurdueU" width="1275" height="151" />
			{#if eyebrow}<span class="eyebrow">{eyebrow}</span>{/if}
		</div>
		<svelte:element this={as} class="word">
			{#if href}<a {href} aria-label="Unseen 2027, event details">Unseen</a>{:else}Unseen{/if}
		</svelte:element>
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
			<p>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
					<circle cx="12" cy="9.8" r="2.6" />
				</svg>
				Loeb Playhouse
			</p>
		</div>
	</div>
	<div class="stub" class:torn onanimationend={() => (torn = false)}>
		<p class="admit-one">Admit <br />one</p>
		<a
			{...tickets}
			class="btn btn--primary"
			bind:this={button}
			onclick={(event) => {
				torn = true;
				countClick(event);
			}}>Get tickets</a
		>
	</div>
</div>

<style>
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
		container-type: inline-size; /* so the word below can be sized from the ticket, not the window */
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

	.eyebrow {
		font-size: 13px;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--border-strong);
	}

	/* The word is about 3.4em wide. Sizing it from the ticket's own width leaves the same
	   clear space before the tear line at every window width (the window width could not:
	   the stub is a different share of it at each size, and "Unseen" nearly touched the line). */
	.word {
		margin: 0 0 0 -0.05em; /* optical: lines the U up with the copy below */
		font-size: min(252px, calc((100cqw - clamp(40px, 9cqw, 76px)) / 3.4));
		font-weight: 700;
		line-height: 0.8;
		letter-spacing: -0.055em;
	}

	.word a {
		color: inherit;
	}

	/* Each fact is an icon and its text, close together; the facts sit well apart. */
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3) var(--space-7);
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

	/* A tap on a phone leaves :hover stuck, so the button stays red there. */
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

	@media (max-width: 1000px) {
		.pass {
			padding: var(--space-6);
		}

		.stub {
			padding: var(--space-6) var(--space-5);
		}

		.facts {
			column-gap: var(--space-6);
		}

		.facts p {
			font-size: 17px;
		}
	}

	/* Phones: the stub moves under the ticket, so the tear line turns sideways. */
	@media (max-width: 720px) {
		.ticket {
			grid-template-columns: minmax(0, 1fr);
		}

		.pass {
			gap: var(--space-6);
			padding: var(--space-6) var(--space-5) var(--space-7);
			mask-image:
				radial-gradient(circle 4px at 50% 100%, #0000 96%, #000),
				radial-gradient(circle 15px at 0 100%, #0000 98%, #000),
				radial-gradient(circle 15px at 100% 100%, #0000 98%, #000);
			mask-size: 18px 100%, 100% 100%, 100% 100%;
		}

		.stub {
			flex-direction: row;
			align-items: center;
			padding: var(--space-6) var(--space-5);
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

		/* Sized from the ticket, not the window: a scrollbar takes width the window units count. */
		.word {
			font-size: 28.5cqw;
		}

		.facts {
			padding-top: var(--space-5);
		}

		.admit-one {
			font-size: 22px;
		}

		.stub .btn {
			padding: 14px 16px;
			font-size: 14px;
		}
	}

	@media (max-width: 520px) {
		.facts {
			flex-direction: column;
			row-gap: var(--space-4);
		}
	}

	@media (max-width: 380px) {
		.facts p {
			font-size: 15px;
		}
	}
</style>
