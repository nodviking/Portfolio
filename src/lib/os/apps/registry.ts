/**
 * Every app the desktop knows about. Components load lazily, so only apps you open are downloaded.
 * To add an app: create apps/<Name>/<Name>.svelte (it receives `win` and `props`), then add an entry here.
 * Put it in the Dock via shell/Dock.svelte's `dockApps`, or on the desktop via src/lib/data/desktop.ts.
 */
import type { Component } from 'svelte';
import type { IconName } from '../ui/icons/names.ts';
import type { Win } from '../stores/windows.svelte.ts';

export type AppId =
	| 'finder'
	| 'safari'
	| 'messages'
	| 'notes'
	| 'photos'
	| 'terminal'
	| 'storeenv'
	| 'icurus'
	| 'textedit'
	| 'preview'
	| 'contacts'
	| 'about'
	| 'info';

export interface AppProps {
	win: Win;
	props: Record<string, unknown>;
}

export interface AppDef {
	id: AppId;
	name: string;
	icon: IconName;
	/** Default window size. */
	size: [number, number];
	min?: [number, number];
	/** Listed in Launchpad / the mobile home screen. */
	launchpad?: boolean;
	/** Window key: windows with the same key are reused instead of opened twice. */
	key?: (props: Record<string, unknown>) => string;
	load: () => Promise<{ default: Component<AppProps> }>;
}

export const apps: Record<AppId, AppDef> = {
	finder: {
		id: 'finder',
		name: 'Finder',
		icon: 'finder',
		size: [820, 500],
		min: [520, 320],
		launchpad: true,
		key: (p) => `finder:${(p.path as string) ?? 'desktop'}`,
		load: () => import('./Finder/Finder.svelte')
	},
	safari: { id: 'safari', name: 'Safari', icon: 'safari', size: [1000, 660], min: [480, 360], launchpad: true, load: () => import('./Safari/Safari.svelte') },
	messages: { id: 'messages', name: 'Messages', icon: 'messages', size: [700, 520], min: [420, 360], launchpad: true, load: () => import('./Messages/Messages.svelte') },
	notes: { id: 'notes', name: 'Notes', icon: 'notes', size: [780, 520], min: [480, 320], launchpad: true, load: () => import('./Notes/Notes.svelte') },
	photos: { id: 'photos', name: 'Photos', icon: 'photos', size: [960, 620], min: [520, 360], launchpad: true, load: () => import('./Photos/Photos.svelte') },
	terminal: { id: 'terminal', name: 'Terminal', icon: 'terminal', size: [680, 430], min: [400, 240], launchpad: true, load: () => import('./Terminal/Terminal.svelte') },
	storeenv: { id: 'storeenv', name: 'StoreEnv', icon: 'storeenv', size: [900, 600], min: [520, 380], launchpad: true, load: () => import('./StoreEnv/StoreEnv.svelte') },
	icurus: { id: 'icurus', name: 'Icurus', icon: 'icurus', size: [820, 580], min: [480, 360], launchpad: true, load: () => import('./Icurus/Icurus.svelte') },
	textedit: {
		id: 'textedit',
		name: 'TextEdit',
		icon: 'textedit',
		size: [560, 460],
		min: [340, 240],
		launchpad: true,
		key: (p) => `textedit:${(p.doc as string) ?? (p.title as string) ?? 'untitled'}`,
		load: () => import('./TextEdit/TextEdit.svelte')
	},
	preview: { id: 'preview', name: 'Preview', icon: 'preview', size: [620, 760], min: [360, 400], launchpad: true, load: () => import('./Preview/Preview.svelte') },
	contacts: { id: 'contacts', name: 'Contacts', icon: 'contacts', size: [620, 440], min: [420, 320], launchpad: true, load: () => import('./Contacts/Contacts.svelte') },
	about: { id: 'about', name: 'About This Mac', icon: 'finder', size: [300, 400], min: [280, 360], load: () => import('./About/About.svelte') },
	info: {
		id: 'info',
		name: 'Info',
		icon: 'finder',
		size: [280, 380],
		min: [260, 300],
		key: (p) => `info:${(p.id as string) ?? ''}`,
		load: () => import('./Info/Info.svelte')
	}
};

export const launchpadApps = Object.values(apps).filter((a) => a.launchpad);
