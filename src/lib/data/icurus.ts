/**
 * ICURUS: case study shown in the Icurus app window (Dock + Projects folder). Shaped like storeenv.ts.
 * Search for `TODO:` to find copy that still needs writing. Lines that start with TODO are hidden in the UI.
 */

export const icurus = {
	title: 'ICURUS',
	subtitle: 'An AI research assistant for satellite data that grades every answer for trust.',
	role: 'TODO: role (e.g. Team lead, full-stack + AI)',
	status: 'Building',
	stack: ['SvelteKit', 'FastAPI', 'LangGraph'],
	links: [] as { label: string; href: string }[] // TODO: add a live link or repo when public
} as const;

export interface IcurusFeature {
	title: string;
	body: string;
}

export const icurusFeatures: IcurusFeature[] = [
	{
		title: 'Ask in plain language',
		body: 'Ask about satellite and Earth-observation data the way you would ask a colleague.'
	},
	{
		title: 'Specialist geo models',
		body: 'Each question is routed to the geo model that fits it, orchestrated with LangGraph.'
	},
	{
		title: 'Trust grades',
		body: 'Every result comes with a trust grade that explains how far to rely on it.'
	},
	{ title: 'TODO: feature title', body: 'TODO: one-line description' }
];

/** Short case-study paragraphs: problem, approach, outcome. */
export const icurusStory: { heading: string; body: string }[] = [
	{ heading: 'Problem', body: 'TODO: what made satellite data hard to use, and for whom.' },
	{ heading: 'Approach', body: 'TODO: how ICURUS answers questions and grades its own confidence.' },
	{ heading: 'Outcome', body: 'TODO: results, users, or the buildathon outcome (ask before showing).' }
];

/** Hide "TODO:" placeholders in the UI; they stay visible in this file. */
export const shown = (s: string) => !s.trim().startsWith('TODO');
