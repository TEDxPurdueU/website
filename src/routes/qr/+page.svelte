<script>
	import qrcode from 'qrcode-generator';
	import NewShortLink from '$lib/components/NewShortLink.svelte';
	import { pages, ticketsUrl } from '$lib/nav.js';
	import { absoluteUrl } from '$lib/seo.js';
	import { shortLinks } from '$lib/shortlinks.js';
	import { SOURCES, slug } from '$lib/utm.js';

	// Read as text by the code's default; this makes accents and emoji survive too.
	qrcode.stringToBytes = (text) => Array.from(new TextEncoder().encode(text));

	// The X from the site's favicon, on a 32 x 32 grid (it spans 4 to 28).
	const X_MARK = 'M4 4H12.8L28 28H19.2ZM19.2 4H28L12.8 28H4Z';
	const RED = '#ff2b06';
	// The blank border a scanner needs around the code, in modules.
	const MARGIN = 4;

	/** @param {string} what */
	const label = (what) => what.charAt(0).toUpperCase() + what.slice(1);
	// Short links come from the shared list, so a new one shows up here as soon as it is added.
	const links = $state(shortLinks.map(({ slug: name, what }) => ({ name, label: label(what) })));

	// What the code opens: a link picked from the list, or whatever is typed ('' means typed).
	let choice = $state('');
	let text = $state('https://tedxpurdueu.org');
	let source = $state('');
	// The color field starts at the same white (written plainly in the markup, because a bound value makes
	// the browser warn while the page loads) and only ever reports changes back here.
	let background = $state('#ffffff');
	let transparent = $state(false);
	let noLogo = $state(false);
	let invertLogo = $state(false);
	let status = $state('');

	const base = $derived((choice || text).trim());
	const tag = $derived(slug(source));

	// The source rides along as ?utm_source=..., the one tag the site's analytics keep.
	// Anything that is not a web link (plain text) is left as typed.
	const data = $derived.by(() => {
		if (!tag) return base;
		try {
			const link = new URL(base);
			if (link.protocol !== 'https:' && link.protocol !== 'http:') return base;
			link.searchParams.set('utm_source', tag);
			return link.toString();
		} catch {
			return base;
		}
	});

	/** Relative brightness, 0 (black) to 1 (white). @param {string} hex */
	function brightness(hex) {
		const [r, g, b] = [1, 3, 5].map((i) => {
			const c = parseInt(hex.slice(i, i + 2), 16) / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	}

	/**
	 * Draws the code as an SVG measured in modules (the little squares). The logo needs
	 * the highest error correction, and its square is knocked out of the code so the
	 * scanner sees blank space there, not a logo over data. With no logo the code can use
	 * a lower level, which makes it simpler to scan.
	 */
	const code = $derived.by(() => {
		if (!data) return { svg: '', error: '' };
		try {
			const qr = qrcode(0, noLogo ? 'M' : 'H');
			qr.addData(data);
			qr.make();
			const count = qr.getModuleCount();
			const total = count + MARGIN * 2;
			// An odd number of modules, so the logo sits exactly in the middle (none when there is no logo).
			const plate = noLogo ? 0 : Math.round(count * 0.25) | 1;
			const from = (count - plate) / 2;
			const middle = total / 2;
			// Black ink on a light background, white on a dark one.
			const ink = transparent || brightness(background) > 0.179 ? '#000' : '#fff';
			// The red X would vanish on a red background (the brand color), so it takes the ink color there.
			const [a, b] = [brightness(RED) + 0.05, brightness(background) + 0.05];
			const redHidden = !transparent && Math.max(a, b) / Math.min(a, b) < 2;
			const mark = invertLogo ? '#fff' : redHidden ? ink : RED;

			let cells = '';
			for (let row = 0; row < count; row++) {
				for (let col = 0; col < count; col++) {
					const inLogo = row >= from && row < from + plate && col >= from && col < from + plate;
					if (qr.isDark(row, col) && !inLogo) cells += `M${col + MARGIN} ${row + MARGIN}h1v1h-1z`;
				}
			}

			// Whole pixels per module keep the edges sharp; 1024px is enough for print.
			const size = total * Math.ceil(1024 / total);
			const scale = (plate * 0.62) / 24;
			const svg =
				`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}">` +
				(transparent ? '' : `<rect width="${total}" height="${total}" fill="${background}"/>`) +
				`<path shape-rendering="crispEdges" fill="${ink}" d="${cells}"/>` +
				(noLogo
					? ''
					: (invertLogo
							? `<rect x="${MARGIN + from}" y="${MARGIN + from}" width="${plate}" height="${plate}" fill="${RED}"/>`
							: '') +
						`<path fill="${mark}" transform="translate(${middle} ${middle}) scale(${scale}) translate(-16 -16)" d="${X_MARK}"/>`) +
				'</svg>';
			return { svg, error: '' };
		} catch {
			return { svg: '', error: 'That is too long for a QR code. Shorten it and try again.' };
		}
	});

	// Named after what it opens, e.g. tedx-qr-tedxpurdueu-org-apply-flyer.
	const fileName = $derived(
		['tedx-qr', slug(base.toLowerCase().replace(/^https?:\/\/(www\.)?/, '')).slice(0, 40), tag]
			.filter(Boolean)
			.join('-')
	);

	/** @param {string} name */
	function added(name) {
		links.push({ name, label: label(name.replaceAll('-', ' ')) });
		choice = absoluteUrl(`/${name}`);
	}

	/**
	 * @param {Blob} blob
	 * @param {string} name
	 */
	function save(blob, name) {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href));
	}

	const downloadSvg = () => save(new Blob([code.svg], { type: 'image/svg+xml' }), `${fileName}.svg`);

	async function downloadPng() {
		status = '';
		const image = new Image();
		image.src = URL.createObjectURL(new Blob([code.svg], { type: 'image/svg+xml' }));
		try {
			await image.decode();
		} catch {
			status = 'Could not make the PNG. Try the SVG.';
			return;
		} finally {
			URL.revokeObjectURL(image.src);
		}
		const canvas = document.createElement('canvas');
		canvas.width = image.naturalWidth;
		canvas.height = image.naturalHeight;
		/** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d')).drawImage(image, 0, 0);
		canvas.toBlob((blob) => blob && save(blob, `${fileName}.png`));
	}
</script>

<svelte:head>
	<title>QR code generator | TEDxPurdueU</title>
	<meta
		name="description"
		content="Make a QR code for a TEDxPurdueU link, with or without the TEDx X in the middle."
	/>
	<!-- A team tool, not a page for visitors: it is linked from nowhere and kept out of search. -->
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="hero section--ruled">
	<div class="hero-inner">
		<div class="eyebrow">Tool</div>
		<h1 class="page-title">QR codes</h1>
		<p class="lede">
			Make a QR code for a flyer, slide or poster. Pick one of our links or type your own, add a
			source to see what it brings in, and download it as a PNG or an SVG.
		</p>
	</div>
</section>

<section class="sec">
	<div class="layout">
		<div class="stack input">
			<div class="field">
				<label class="label" for="destination">What should it open?</label>
				<select id="destination" class="control" bind:value={choice}>
					<option value="">Type your own link or text</option>
					<optgroup label="Main event">
						<option value={ticketsUrl}>Main event tickets (Purdue)</option>
					</optgroup>
					<optgroup label="Site pages">
						{#each pages as page (page.href)}
							<option value={absoluteUrl(page.href)}>{page.footerLabel}</option>
						{/each}
					</optgroup>
					<optgroup label="Short links">
						{#each links as link (link.name)}
							<option value={absoluteUrl(`/${link.name}`)}>{link.label} (/{link.name})</option>
						{/each}
					</optgroup>
				</select>
			</div>

			{#if !choice}
				<div class="field">
					<label class="label" for="text">Link or text</label>
					<textarea
						id="text"
						class="control"
						rows="4"
						bind:value={text}
						placeholder="https://tedxpurdueu.org"
						autocomplete="off"
						autocapitalize="none"
						spellcheck="false"
						aria-describedby="text-hint"
					></textarea>
					<p class="hint" id="text-hint">
						Start a link with https:// so phones open it. The more you type, the busier the code gets.
					</p>
				</div>
			{/if}

			<div class="field">
				<label class="label" for="source">Source</label>
				<input
					id="source"
					class="control"
					type="text"
					list="source-options"
					bind:value={source}
					onblur={() => (source = slug(source))}
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					aria-describedby="source-hint"
				/>
				<datalist id="source-options">
					{#each SOURCES as option (option)}
						<option value={option}></option>
					{/each}
				</datalist>
				<p class="hint" id="source-hint">
					Optional. Where the code will live, like flyer or instagram. It is added to the link so
					analytics can show which one brought people in. Only visits to tedxpurdueu.org are
					counted, not the Purdue ticket page.
				</p>
			</div>
		</div>

		<div class="stack preview">
			<span class="label">Preview</span>
			<!-- The message sits outside the role="img" part, which screen readers treat as a picture. -->
			<div class="qr" class:clear={transparent}>
				{#if code.svg}
					<div class="picture" role="img" aria-label="QR code preview">{@html code.svg}</div>
				{:else}
					<p class="empty hint" class:error={code.error} role="status">{code.error || 'Type a link to see its QR code.'}</p>
				{/if}
			</div>
			{#if code.svg && (choice || tag)}
				<p class="encoded">{data}</p>
			{/if}
			<div class="actions">
				<button type="button" class="btn btn--primary" onclick={downloadPng} disabled={!code.svg}>
					Download PNG
				</button>
				<button type="button" class="btn btn--outline" onclick={downloadSvg} disabled={!code.svg}>
					Download SVG
				</button>
				<!-- Always in the page so screen readers announce the text when it appears. -->
				<p class="status" role="status">{status}</p>
			</div>
			<p class="hint">Test-scan every printed QR code with a phone before it goes to the printer.</p>
		</div>

		<div class="stack options">
			<h2 class="section-title">Options</h2>

			<div class="field">
				<label class="label" for="background">Background color</label>
				<input
					id="background"
					type="color"
					value="#ffffff"
					oninput={(event) => (background = event.currentTarget.value)}
					disabled={transparent}
				/>
			</div>

			<label class="check">
				<input type="checkbox" bind:checked={transparent} />
				Transparent background
			</label>

			<label class="check">
				<input type="checkbox" bind:checked={noLogo} />
				No logo in the center
			</label>

			<label class="check">
				<input type="checkbox" bind:checked={invertLogo} disabled={noLogo} />
				Invert logo color
			</label>

			<p class="hint">
				The code is black on a light background and white on a dark one. Phone cameras usually read
				both, but some scanner apps do not.
			</p>
		</div>
	</div>
</section>

<section class="sec more">
	<NewShortLink oncreated={added} />
</section>

<style>
	.hero {
		padding: var(--hero-top) var(--gutter) var(--section-y);
	}

	.hero-inner {
		max-width: var(--measure);
		display: flex;
		flex-direction: column;
		gap: var(--stack);
	}

	.sec {
		padding: var(--section-y) var(--gutter);
	}

	.more {
		border-top: 1px solid var(--rule);
	}

	/* On a phone the preview follows the link fields, so typing and seeing happen
	   together; the options come after. */
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-7);
	}

	@media (min-width: 900px) {
		.layout {
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--space-8);
			align-items: start;
		}

		.preview {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}

	.input,
	.preview,
	.options {
		gap: var(--space-5);
	}

	textarea.control {
		resize: vertical;
	}

	input[type='color'] {
		width: 64px;
		height: 48px;
		padding: var(--space-1);
		background: var(--bg);
		border: 1px solid var(--text-faint);
		border-radius: var(--radius);
		cursor: pointer;
	}

	input[type='color']:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.check {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 44px;
		font-size: 16px;
		cursor: pointer;
	}

	.check:has(input:disabled) {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.check input {
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--red);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	.status {
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.06em;
		color: var(--red-accessible);
	}

	.qr {
		width: min(100%, 420px);
		aspect-ratio: 1;
		background: var(--bg);
		border: 1px solid var(--border);
	}

	/* The usual checkerboard, so a see-through code reads as see-through. */
	.qr.clear {
		background:
			repeating-conic-gradient(var(--fill) 0% 25%, var(--bg) 0% 50%) 50% / 24px 24px;
	}

	.picture,
	.qr :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.empty {
		display: grid;
		place-items: center;
		height: 100%;
		padding: var(--space-5);
		text-align: center;
	}

	/* The exact link inside the code, once a pick or a source has changed it. */
	.encoded {
		font-family: var(--mono);
		font-size: 14px;
		line-height: 1.55;
		color: var(--text-dim);
		overflow-wrap: anywhere;
	}
</style>
