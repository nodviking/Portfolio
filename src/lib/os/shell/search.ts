/** Spotlight index + a small fuzzy matcher (subsequence with bonuses for word starts and runs). No library. */
import { clients } from '#lib/data/clients.ts';
import { desktopItems } from '#lib/data/desktop.ts';
import { faq } from '#lib/data/faq.ts';
import { projects } from '#lib/data/projects.ts';
import { openApp, openLaunchpad, openPath } from '../actions.ts';
import { launchpadApps, type AppId } from '../apps/registry.ts';
import { FOLDERS } from '../fs.ts';
import type { IconName } from '../ui/icons/names.ts';

export interface Entry {
	id: string;
	title: string;
	subtitle: string;
	group: string;
	icon: IconName | { img: string };
	keywords?: string;
	run: () => void;
}

export function buildIndex(): Entry[] {
	const out: Entry[] = [];
	for (const a of launchpadApps) out.push({ id: `app-${a.id}`, title: a.name, subtitle: 'Application', group: 'Applications', icon: a.icon, run: () => openApp(a.id) });
	out.push({ id: 'app-launchpad', title: 'Launchpad', subtitle: 'Application', group: 'Applications', icon: 'launchpad', run: openLaunchpad });
	for (const p of ['desktop', 'projects', 'clients', 'experience', 'stack', 'downloads', 'applications'])
		out.push({ id: `dir-${p}`, title: FOLDERS[p].name, subtitle: 'Folder', group: 'Folders', icon: 'folder', run: () => openPath(p) });
	out.push({ id: 'dir-design', title: 'Design', subtitle: 'Folder · Photos', group: 'Folders', icon: 'folder', run: () => openApp('photos') });
	// Projects that are also apps (StoreEnv, Icurus) are already listed as applications.
	for (const p of projects.filter((p) => !p.app))
		out.push({
			id: `proj-${p.slug}`,
			title: p.name,
			subtitle: p.tagline.startsWith('TODO') ? 'Project' : p.tagline,
			group: 'Projects',
			icon: p.app ?? 'folder',
			keywords: p.stack.join(' '),
			run: () => (p.app ? openApp(p.app as AppId) : openPath(`projects/${p.slug}`))
		});
	for (const c of clients)
		out.push({
			id: `client-${c.slug}`,
			title: c.name,
			subtitle: c.category,
			group: 'Client Work',
			icon: 'safari',
			keywords: c.stack.join(' ') + ' ' + c.scope.join(' '),
			run: () => openApp('safari', { slug: c.slug })
		});
	for (const d of desktopItems.filter((d) => d.icon !== 'folder'))
		out.push({ id: `doc-${d.id}`, title: d.name, subtitle: d.kind, group: 'Documents', icon: d.icon, run: () => openApp(d.opens.app as AppId, d.opens.props) });
	faq.forEach((f, i) =>
		out.push({ id: `faq-${i}`, title: f.q, subtitle: f.a, group: 'FAQ', icon: 'notes', run: () => openApp('notes', { note: `faq-${i}` }) })
	);
	return out;
}

/** Higher is better; -1 = no match. */
export function fuzzy(q: string, text: string): number {
	q = q.toLowerCase().trim();
	const t = text.toLowerCase();
	if (!q) return 0;
	const idx = t.indexOf(q);
	if (idx >= 0) return 1000 - idx * 4 + (idx === 0 || /\W/.test(t[idx - 1]) ? 200 : 0) - t.length * 0.5;
	let score = 0;
	let ti = 0;
	let run = 0;
	for (const ch of q) {
		if (ch === ' ') continue;
		const found = t.indexOf(ch, ti);
		if (found < 0) return -1;
		run = found === ti ? run + 1 : 0;
		score += 10 + run * 8 + (found === 0 || /\W/.test(t[found - 1]) ? 20 : 0) - Math.min(found - ti, 10);
		ti = found + 1;
	}
	return score - t.length * 0.3;
}

export function search(index: Entry[], q: string, limit = 9): Entry[] {
	if (!q.trim()) return [];
	return index
		.map((e) => ({ e, s: Math.max(fuzzy(q, e.title), fuzzy(q, e.keywords ?? '') - 60, fuzzy(q, e.subtitle) - 120) }))
		.filter((x) => x.s > 0)
		.sort((a, b) => b.s - a.s)
		.slice(0, limit)
		.map((x) => x.e);
}
