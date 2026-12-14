<script>
	import { onMount } from 'svelte';
	import { PASSWORD_SHA256 } from '$lib/linkspassword.js';
	import { site } from '$lib/seo.js';
	import { slug } from '$lib/utm.js';

	/** @type {{ oncreated: (name: string) => void }} */
	let { oncreated } = $props();

	// The password only hides the form from casual visitors (the check runs in the
	// browser). Creating a short link is checked again on the server, in
	// api/shortlinks.js, so the password is kept for the tab and sent along.
	const UNLOCK_KEY = 'tedx_links_password';

	let unlocked = $state(false);
	// A preview or local copy: a link made here does not exist on the real site
	// until this version is merged.
	let offSite = $state(false);
	let password = $state('');
	let entered = $state('');
	let wrong = $state(false);

	let newUrl = $state('');
	let newName = $state('');
	let creating = $state(false);
	let createError = $state('');
	let createNote = $state('');

	/** @param {string} text */
	async function isPassword(text) {
		try {
			const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
			const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
			return hash === PASSWORD_SHA256;
		} catch {
			return false;
		}
	}

	onMount(async () => {
		offSite = !['tedxpurdueu.org', 'www.tedxpurdueu.org'].includes(location.hostname);
		try {
			const saved = sessionStorage.getItem(UNLOCK_KEY);
			if (saved && (await isPassword(saved))) {
				password = saved;
				unlocked = true;
			}
		} catch {
			// Storage can be blocked (private mode); the password is then asked each visit.
		}
	});

	/** @param {SubmitEvent} event */
	async function unlock(event) {
		event.preventDefault();
		if (!(await isPassword(entered))) {
			wrong = true;
			entered = '';
			return;
		}
		password = entered;
		unlocked = true;
		try {
			sessionStorage.setItem(UNLOCK_KEY, entered);
		} catch {
			// Not remembered; the next visit asks again.
		}
	}

	/**
	 * The new link is a commit that Vercel has to build, so it is not reachable for a
	 * minute or so. Ask for it every few seconds and say when it is.
	 *
	 * @param {string} name
	 */
	async function watchLive(name) {
		createNote = `/${name} is created. It goes live in about a minute.`;
		for (let tries = 0; tries < 36; tries++) {
			await new Promise((resolve) => setTimeout(resolve, 5000));
			try {
				const res = await fetch(`/${name}?live=${Date.now()}`, { method: 'HEAD', cache: 'no-store' });
				if (res.ok) return (createNote = `/${name} is live.`);
			} catch {
				// Offline for a moment; try again.
			}
		}
		createNote = `/${name} is created but is taking longer than usual to go live.`;
	}

	/** @param {SubmitEvent} event */
	async function createLink(event) {
		event.preventDefault();
		const name = slug(newName);
		createError = createNote = '';
		creating = true;
		try {
			const res = await fetch('/api/shortlinks', {
				method: 'POST',
				headers: { 'content-type': 'application/json', 'x-links-password': password },
				body: JSON.stringify({ slug: name, url: newUrl.trim() })
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) {
				createError =
					data.error ??
					(res.status === 404
						? 'The short link service is not available here. It only runs on the live site and previews.'
						: 'Could not create the link. Try again.');
				return;
			}
			oncreated(name);
			newUrl = newName = '';
			watchLive(name);
		} catch {
			createError = 'Could not reach the short link service. Check your connection and try again.';
		} finally {
			creating = false;
		}
	}
</script>

<div class="stack short">
	<h2 class="section-title">New short link</h2>
	<p class="body-text">
		Make a short address like {site.url.replace('https://', '')}/apply that sends people on to any
		link. It then shows up in the list above, ready for a QR code.
	</p>

	{#if !unlocked}
		<form class="stack form" onsubmit={unlock}>
			<div class="field">
				<label class="label" for="password">Team password</label>
				<input
					id="password"
					class="control"
					type="password"
					bind:value={entered}
					oninput={() => (wrong = false)}
					required
					autocomplete="current-password"
					aria-invalid={wrong}
					aria-describedby={wrong ? 'password-error' : undefined}
				/>
				{#if wrong}
					<p class="error" id="password-error" role="alert">That password is not right.</p>
				{/if}
			</div>
			<button type="submit" class="btn btn--primary">Unlock</button>
		</form>
	{:else}
		<form class="stack form" onsubmit={createLink}>
			<div class="field">
				<label class="label" for="new-url">Where should it go?</label>
				<input
					id="new-url"
					class="control"
					type="url"
					bind:value={newUrl}
					required
					placeholder="https://"
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
				/>
			</div>

			<div class="field">
				<label class="label" for="new-name">Short name</label>
				<input
					id="new-name"
					class="control"
					type="text"
					bind:value={newName}
					onblur={() => (newName = slug(newName))}
					required
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					aria-describedby="new-name-hint"
				/>
				<p class="hint" id="new-name-hint">The link will be {site.url.replace('https://', '')}/{slug(newName) || 'name'}</p>
			</div>

			<button type="submit" class="btn btn--primary create" disabled={creating}>
				{creating ? 'Creating' : 'Create short link'}
			</button>
			{#if createError}
				<p class="error" role="alert">{createError}</p>
			{/if}
			<!-- Always in the page so screen readers announce the text when it appears. -->
			<p class="note" role="status">{createNote}</p>
		</form>
	{/if}

	{#if offSite}
		<p class="hint">
			This is not the live site. A short link made here only works on {site.url.replace('https://', '')}
			once this version is merged.
		</p>
	{/if}
</div>

<style>
	.short,
	.form {
		gap: var(--space-5);
	}

	.short {
		max-width: 520px;
	}

	.create {
		align-self: flex-start;
	}

	.note {
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.06em;
	}
</style>
