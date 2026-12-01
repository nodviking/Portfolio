/**
 * Desktop: the icons in the top-right grid, what each one opens, and the Read me / Résumé content.
 * Grid positions count from the top-right corner: col 0 is the rightmost column.
 * To add a desktop item: add an entry here. `opens.app` is an app id from src/lib/os/apps/registry.ts.
 */
import { aboutParagraph } from './about.ts';
import { heroIntro } from './hero.ts';
import { site } from './site.ts';

export type DesktopIcon = 'folder' | 'text' | 'pdf' | 'vcf';

export interface DesktopItem {
	id: string;
	name: string;
	icon: DesktopIcon;
	/** What double-click opens. `props` are passed to the app window. */
	opens: { app: string; props?: Record<string, unknown> };
	/** Default grid cell, from the top-right corner. */
	col: number;
	row: number;
	/** Shown in Get Info. */
	kind: string;
}

export const desktopItems: DesktopItem[] = [
	{ id: 'projects', name: 'Projects', icon: 'folder', kind: 'Folder', opens: { app: 'finder', props: { path: 'projects' } }, col: 0, row: 0 },
	{ id: 'clients', name: 'Client Work', icon: 'folder', kind: 'Folder', opens: { app: 'finder', props: { path: 'clients' } }, col: 0, row: 1 },
	{ id: 'design', name: 'Design', icon: 'folder', kind: 'Folder', opens: { app: 'photos' }, col: 0, row: 2 },
	{ id: 'experience', name: 'Experience', icon: 'folder', kind: 'Folder', opens: { app: 'finder', props: { path: 'experience' } }, col: 0, row: 3 },
	{ id: 'stack', name: 'Stack', icon: 'folder', kind: 'Folder', opens: { app: 'finder', props: { path: 'stack' } }, col: 0, row: 4 },
	{ id: 'readme', name: 'Read me.txt', icon: 'text', kind: 'Plain Text', opens: { app: 'textedit', props: { doc: 'readme' } }, col: 1, row: 0 },
	{ id: 'resume', name: 'Résumé.pdf', icon: 'pdf', kind: 'PDF document', opens: { app: 'preview' }, col: 1, row: 1 },
	{ id: 'contact', name: 'Contact.vcf', icon: 'vcf', kind: 'vCard', opens: { app: 'contacts' }, col: 1, row: 2 }
];

/**
 * Résumé shown in Preview. `pdf` is the file people open / download; `page` is an image of page 1 so it shows in
 * every browser (phones and many browsers can't embed PDFs). After replacing the PDF, regenerate the image
 * (macOS): sips -s format png --resampleWidth 1700 static/resume.pdf --out resume.png, then save it as
 * static/resume.webp.
 */
export const resume = { pdf: '/resume.pdf', page: '/resume.webp', pageW: 1700, pageH: 2200, downloadName: `Resume-${site.brand}.pdf` };

/** Read me.txt, typed out in TextEdit. */
export const readme = [`Hi, I'm ${site.brand}.`, '', ...heroIntro, '', aboutParagraph, '', 'Open the folders on the right, or press ⌘K to search.'].join('\n');

/** Help → Keyboard Shortcuts (TextEdit). */
export const shortcutsText = [
	'Keyboard shortcuts',
	'',
	'⌘K  or  ⌘Space     Spotlight',
	'⌘W  (or ⌥W)        Close window',
	'⌘M  (or ⌥M)        Minimize window',
	'⌘`  (or ⌥`)        Cycle windows',
	'⌃⌘F                Zoom window',
	'⌃⌘Q                Lock screen',
	'⇧⌘D                New Finder window (Desktop)',
	'F4                 Launchpad',
	'Space              Quick Look (Finder, Photos)',
	'Enter              Open the selected icon',
	'Arrow keys         Move between icons, menus and Dock items',
	'',
	'Browsers keep some ⌘ shortcuts for themselves, so ⌥ works as a stand-in.'
].join('\n');
