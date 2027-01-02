import { track } from '$lib/analytics.js';

/** Ticketmaster checkout for Unseen 2027. The event page and the homepage ticket share it. */
export const TICKETS_URL = 'https://am.ticketmaster.com/purdue/buy/ism/VEVEWFBVMjc=';

/**
 * The layout only counts links to forms, so ticket clicks are counted here
 * under the same event name. Middle-click arrives as `auxclick`.
 *
 * @param {MouseEvent} event
 */
export function countClick(event) {
	if (event.button > 1) return;
	track('outbound_click', { destination: TICKETS_URL }, true);
}

/** Attributes for every "Get tickets" link. */
export const tickets = {
	href: TICKETS_URL,
	target: '_blank',
	rel: 'noopener noreferrer',
	onclick: countClick,
	onauxclick: countClick
};
