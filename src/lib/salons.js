/**
 * Every salon, in any order. The salons page splits them into Upcoming and Past
 * by `end`, so nothing here needs moving once a salon is over.
 *
 * `image` is a portrait (4:5) path under `static/`, or `null` until we have one
 * — those render the hatched placeholder. `collab`, `publishAt` and `rsvp` are
 * optional. Times are Purdue local time (America/Indiana/Indianapolis).
 *
 * `publishAt` (same format as `start`) keeps a salon off the page until that
 * moment. The salons page checks it in the visitor's browser, so a salon can be
 * merged ahead of time and appears on its own; until the next deploy the
 * prerendered HTML does not include it. On Vercel previews and localhost the
 * page offers a toggle to show unpublished salons for debugging.
 *
 * @type {{
 *   slug: string,
 *   title: string,
 *   blurb: string,
 *   start: string,
 *   end: string,
 *   collab: string | null,
 *   publishAt?: string | null,
 *   image: string | null,
 *   imageAlt: string,
 *   rsvp: string | null
 * }[]}
 */
export const salons = [
	{
		slug: 'daniel-stenberg-ama',
		title: 'AMA with Daniel Stenberg',
		blurb:
			'Ask the inventor of cURL anything. cURL powers HTTP requests on billions of devices, and Daniel was recently awarded the Gold Medal by the Royal Swedish Academy of Engineering Sciences.',
		start: '2026-10-17T12:00',
		end: '2026-10-17T13:00',
		collab: 'Purdue Hackers',
		image: '/img/salon-daniel-stenberg.webp',
		imageAlt: 'Flyer for the AMA with Daniel Stenberg, Sat Oct 17 at 12:00 PM',
		rsvp: 'https://luma.com/ovmbfrtu'
	},
	{
		slug: 'yc-at-purdue',
		title: 'Y Combinator at Purdue',
		blurb:
			'A fireside chat with Harshita Arora, General Partner at Y Combinator, on building startups. YC has backed OpenAI, Airbnb, DoorDash, Reddit and Twitch.',
		start: '2026-10-26T17:30',
		end: '2026-10-26T20:30',
		collab: null,
		image: '/img/salon-yc-purdue.webp',
		imageAlt: 'Flyer for Y Combinator at Purdue, a fireside chat with Harshita Arora, Oct 26 at 5:30 PM',
		rsvp: 'https://events.ycombinator.com/yc-purdue-2026'
	},
	{
		slug: 'talks-on-tap',
		title: 'Talks on Tap',
		blurb:
			'Join us for food and drinks while Dr. Christian Butzke talks about the history of wine and Dr. Jason Morphew about the cognitive science of learning. Come with friends and take a break from the study grind. RSVP to get the address.',
		start: '2026-12-08T18:30',
		end: '2026-12-08T20:30',
		collab: null,
		publishAt: '2026-11-30T18:00',
		image: '/img/salon-talks-on-tap.webp',
		imageAlt:
			'Flyer for Talks on Tap with Christian Butzke on the history of wine and Jason Morphew on the cognitive science of learning, Tuesday, December 8',
		rsvp: 'https://luma.com/cpka97lp'
	}
];
