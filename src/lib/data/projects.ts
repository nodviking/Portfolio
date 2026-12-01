/**
 * Projects folder: one subfolder per project. StoreEnv and ICURUS come from their own data files; the rest from
 * lab.ts, plus two placeholders. Lines that start with TODO are hidden in the UI.
 */
import { lab } from './lab.ts';
import { storeenv } from './storeenv.ts';
import { icurus } from './icurus.ts';

export interface Project {
	slug: string;
	name: string;
	tagline: string;
	stack: string[];
	status?: string;
	links: { label: string; href: string }[];
	/** Opens this built-in app instead of the generic project window. */
	app?: 'storeenv' | 'icurus';
}

const fromLab = lab
	.filter((l) => !/icurus/i.test(l.title))
	.map<Project>((l) => ({
		slug: l.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
		name: l.title,
		tagline: l.body,
		stack: l.stack,
		status: l.readout[0]?.replace(/^status:\s*/, ''),
		links: l.href ? [{ label: new URL(l.href).host, href: l.href }] : []
	}));

export const projects: Project[] = [
	{
		slug: 'storeenv',
		name: storeenv.title,
		tagline: storeenv.subtitle,
		stack: ['CLI', 'Web app', 'VS Code extension'],
		status: storeenv.role,
		links: [...storeenv.links],
		app: 'storeenv'
	},
	{
		slug: 'icurus',
		name: icurus.title,
		tagline: icurus.subtitle,
		stack: [...icurus.stack],
		status: icurus.status,
		links: [...icurus.links],
		app: 'icurus'
	},
	{
		slug: 'codochamp',
		name: 'Codochamp',
		tagline: 'TODO: one-line description of Codochamp',
		stack: [], // TODO: stack
		links: []
	},
	{
		slug: 'trinetra',
		name: 'Trinetra',
		tagline: 'TODO: one-line description of Trinetra',
		stack: [], // TODO: stack
		links: []
	},
	...fromLab
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
