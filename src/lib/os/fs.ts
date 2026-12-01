/**
 * Virtual filesystem built from src/lib/data. Finder browses it, Terminal `ls`/`cd`/`cat`s it, Spotlight
 * searches it. To add a desktop folder: add a FOLDERS entry here and a desktop item in src/lib/data/desktop.ts
 * whose `opens` is `{ app: 'finder', props: { path: '<your path>' } }`.
 */
import { aboutParagraph } from '#lib/data/about.ts';
import { clients } from '#lib/data/clients.ts';
import { design } from '#lib/data/design.ts';
import { desktopItems, readme, type DesktopItem } from '#lib/data/desktop.ts';
import { displayDates, experience } from '#lib/data/experience.ts';
import { projects } from '#lib/data/projects.ts';
import { site } from '#lib/data/site.ts';
import { stack } from '#lib/data/stack.ts';
import { apps, launchpadApps, type AppId } from './apps/registry.ts';
import type { IconName } from './ui/icons/names.ts';

export type Open = { app: AppId; props?: Record<string, unknown> } | { href: string };
export type TagId = 'client' | 'product' | 'design' | 'freelance' | 'education';

export const TAGS: { id: TagId; name: string; color: string }[] = [
	{ id: 'client', name: 'Client', color: '#ff453a' },
	{ id: 'product', name: 'Product', color: '#ff9f0a' },
	{ id: 'design', name: 'Design', color: '#bf5af2' },
	{ id: 'freelance', name: 'Freelance', color: '#30d158' },
	{ id: 'education', name: 'Education', color: '#0a84ff' }
];

export interface FsItem {
	id: string;
	name: string;
	icon: IconName | { img: string };
	kind: string;
	/** Folders: the path Finder navigates to. */
	path?: string;
	/** Files / apps / links: what opening does. */
	open?: Open;
	date?: string;
	company?: string;
	tag?: TagId;
	/** `cat` output in Terminal and the TextEdit body. */
	text?: string;
}

export interface Folder {
	name: string;
	icon: IconName;
	parent: string | null;
	view?: 'icons' | 'list' | 'gallery';
	items: () => FsItem[];
}

const shown = (s?: string) => !!s && !s.trim().startsWith('TODO');
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function desktopItem(d: DesktopItem): FsItem {
	const p = d.opens.props?.path as string | undefined;
	const icon: IconName = d.icon === 'folder' ? 'folder' : d.icon;
	if (d.icon === 'folder') return { id: d.id, name: d.name, icon, kind: d.kind, path: p ?? d.id };
	return { id: d.id, name: d.name, icon, kind: d.kind, open: d.opens as Open, text: d.id === 'readme' ? readme : undefined };
}

const projectFolder = (s: string) => `projects/${s}`;

export const FOLDERS: Record<string, Folder> = {
	desktop: { name: 'Desktop', icon: 'folder', parent: null, items: () => desktopItems.map(desktopItem) },
	projects: {
		name: 'Projects',
		icon: 'folder',
		parent: 'desktop',
		items: () => projects.map((p) => ({ id: p.slug, name: p.name, icon: 'folder', kind: 'Folder', path: projectFolder(p.slug), tag: 'product' }))
	},
	clients: {
		name: 'Client Work',
		icon: 'folder',
		parent: 'desktop',
		items: () =>
			clients.map((c) => ({
				id: c.slug,
				name: c.name,
				icon: { img: `/work/${c.slug}-desktop.webp` },
				kind: 'Case study',
				open: { app: 'safari', props: { slug: c.slug } },
				date: c.year,
				company: c.category,
				tag: 'client',
				text: `${c.name}\n${c.category}\n\n${c.description}\n\n${c.url}`
			}))
	},
	design: {
		name: 'Design',
		icon: 'folder',
		parent: 'desktop',
		view: 'icons',
		items: () =>
			design.map((d) => ({
				id: d.slug,
				name: `${d.alt}.webp`,
				icon: { img: `/design/${d.slug}.webp` },
				kind: `${d.kind} · WebP image`,
				open: { app: 'photos', props: { piece: d.slug } },
				tag: 'design'
			}))
	},
	experience: {
		name: 'Experience',
		icon: 'folder',
		parent: 'desktop',
		view: 'list',
		items: () =>
			experience.map((e) => ({
				id: slug(e.role),
				name: e.role,
				icon: 'text',
				kind: e.kind,
				date: displayDates(e.dates) || '—',
				company: e.org,
				tag: e.kind === 'Education' ? 'education' : e.kind === 'Product' ? 'product' : 'freelance',
				text: [e.role, e.org, displayDates(e.dates), '', e.body ?? ''].filter((l, i) => i > 2 || l).join('\n'),
				open: {
					app: 'textedit',
					props: { title: `${e.role}.txt`, text: [e.role, e.org, displayDates(e.dates), '', e.body ?? ''].join('\n').trim() }
				}
			}))
	},
	stack: {
		name: 'Stack',
		icon: 'folder',
		parent: 'desktop',
		items: () => stack.map((s) => ({ id: s.key, name: s.key[0].toUpperCase() + s.key.slice(1), icon: 'folder', kind: 'Folder', path: `stack/${s.key}` }))
	},
	downloads: {
		name: 'Downloads',
		icon: 'folder',
		parent: null,
		items: () => [
			...desktopItems.filter((d) => d.id === 'resume' || d.id === 'contact').map(desktopItem),
			{ id: 'storeenv-cli', name: 'storeenv-cli (GitHub)', icon: 'link', kind: 'Web link', open: { href: 'https://github.com/nodviking/storeenv-cli' } }
		]
	},
	applications: {
		name: 'Applications',
		icon: 'folder',
		parent: null,
		items: () => launchpadApps.map((a) => ({ id: a.id, name: a.name, icon: a.icon, kind: 'Application', open: { app: a.id } }))
	},
	trash: { name: 'Trash', icon: 'trash', parent: null, items: () => [] }
};

// One subfolder per project.
for (const p of projects) {
	FOLDERS[projectFolder(p.slug)] = {
		name: p.name,
		icon: 'folder',
		parent: 'projects',
		items: () => {
			const about = [p.name, shown(p.tagline) ? p.tagline : '', p.stack.length ? `Stack: ${p.stack.join(', ')}` : '', p.status ? `Status: ${p.status}` : '']
				.filter(Boolean)
				.join('\n');
			const out: FsItem[] = [];
			if (p.app) out.push({ id: `${p.slug}-app`, name: `${p.name}.app`, icon: p.app, kind: 'Application', open: { app: p.app }, tag: 'product' });
			for (const l of p.links) out.push({ id: slug(l.label), name: l.label, icon: 'link', kind: 'Web link', open: { href: l.href } });
			out.push({
				id: 'about',
				name: 'About.txt',
				icon: 'text',
				kind: 'Plain Text',
				text: shown(p.tagline) ? about : `${p.name}\n\nDetails coming soon.`,
				open: { app: 'textedit', props: { title: `${p.name} — About.txt`, text: shown(p.tagline) ? about : `${p.name}\n\nDetails coming soon.` } }
			});
			return out;
		}
	};
}
for (const s of stack) {
	FOLDERS[`stack/${s.key}`] = {
		name: s.key[0].toUpperCase() + s.key.slice(1),
		icon: 'folder',
		parent: 'stack',
		items: () => s.tags.map((t) => ({ id: slug(t), name: t, icon: 'app', kind: s.key, text: `${t} — part of my ${s.key} stack.` }))
	};
}
// Tag views (Finder sidebar → Tags).
for (const t of TAGS) {
	FOLDERS[`tags/${t.id}`] = {
		name: t.name,
		icon: 'folder',
		parent: null,
		items: () => {
			const all = ['projects', 'clients', 'design', 'experience'].flatMap((p) => FOLDERS[p].items());
			return all.filter((i) => i.tag === t.id);
		}
	};
}

export const folder = (path: string) => FOLDERS[path] ?? null;

/** "Desktop › Projects › StoreEnv" crumbs. */
export function crumbs(path: string): { path: string; name: string }[] {
	const out: { path: string; name: string }[] = [];
	let p: string | null = path;
	while (p && FOLDERS[p]) {
		out.unshift({ path: p, name: FOLDERS[p].name });
		p = FOLDERS[p].parent;
	}
	return out;
}

/** Plain-text documents for Terminal `cat` and Spotlight. */
export const docs: Record<string, string> = {
	'readme.txt': readme,
	'about.md': aboutParagraph,
	'contact.vcf': `BEGIN:VCARD\nFN:${site.brand}\nEMAIL:${site.email}\nURL:${site.github}\nURL:${site.linkedin}\nADR:${site.location}\nEND:VCARD`
};

export const appName = (id: AppId) => apps[id].name;
