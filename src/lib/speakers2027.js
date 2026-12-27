/**
 * The six Unseen 2027 speakers, in the order the event page shows them.
 *
 * This repo is public and the names are secret until each speaker's reveal day
 * (Jan 25 to 30, 2027). Until then an entry holds only its `clue`, and nothing
 * else about the person may be in the repo. To reveal a speaker, add `name`,
 * plus `line` (one short descriptor) and `photo` (a path under static/, such as
 * `/speakers/<slug>.webp`) if we have them. The page does the rest.
 *
 * They are revealed one by one, starting from the last entry. The order and the
 * clues below are placeholders until the team confirms them.
 *
 * @type {{ clue: string, name?: string, line?: string, photo?: string }[]}
 */
export const speakers = [
	{ clue: 'A voice that shaped culture' },
	{ clue: 'From the frontiers of science and technology' },
	{ clue: 'An idea ahead of its time' },
	{ clue: 'A quiet, radical way of thinking' },
	{ clue: 'The people behind the work' },
	{ clue: 'The Student Speaker Competition winner' }
];
