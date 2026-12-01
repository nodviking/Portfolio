/** Menu bar contents. Built on demand so they reflect the focused window. */
import { site } from '#lib/data/site.ts';
import { openApp, openLaunchpad, openPath } from '../actions.ts';
import { apps } from '../apps/registry.ts';
import { desktop } from '../stores/desktop.svelte.ts';
import { system } from '../stores/system.svelte.ts';
import { wm } from '../stores/windows.svelte.ts';
import { desktopItems } from '#lib/data/desktop.ts';

export interface MenuItem {
	label?: string;
	shortcut?: string;
	action?: () => void;
	disabled?: boolean;
	checked?: boolean;
	sep?: boolean;
}
export interface Menu {
	id: string;
	label: string;
	bold?: boolean;
	mark?: boolean;
	items: MenuItem[];
}

const sep: MenuItem = { sep: true };

export function buildMenus(): Menu[] {
	const f = wm.focused;
	const appLabel = f ? apps[f.app].name : 'Finder';
	const isFinder = f?.app === 'finder';
	const view = (f?.props.view as string) ?? 'icons';
	const setView = (v: string) => f && (f.props = { ...f.props, view: v });

	return [
		{
			id: 'apple',
			label: 'nodviking menu',
			mark: true,
			items: [
				{ label: 'About This Mac', action: () => openApp('about') },
				sep,
				{ label: 'System Settings…', action: () => (system.controlCenter = true) },
				{ label: 'View Classic Site', action: () => (location.href = '/classic') },
				sep,
				{ label: 'Sleep', action: () => system.sleep() },
				{ label: 'Restart…', action: () => system.restart() },
				sep,
				{ label: 'Lock Screen', shortcut: '⌃⌘Q', action: () => system.lock() }
			]
		},
		{
			id: 'app',
			label: appLabel,
			bold: true,
			items: [
				{ label: `About ${appLabel}`, action: () => openApp('about') },
				sep,
				{ label: 'Settings…', shortcut: '⌘,', action: () => (system.controlCenter = true) },
				sep,
				{
					label: `Quit ${appLabel}`,
					shortcut: '⌘Q',
					disabled: !f,
					action: () => f && wm.list.filter((w) => w.app === f.app).forEach((w) => wm.requestClose(w.id))
				}
			]
		},
		{
			id: 'file',
			label: 'File',
			items: [
				{ label: 'New Finder Window', shortcut: '⌘N', action: () => openPath('desktop') },
				{ label: 'New Terminal Window', action: () => openApp('terminal') },
				{ label: 'Open…', shortcut: '⌘O', action: () => (system.spotlight = true) },
				sep,
				{ label: 'Get Info', shortcut: '⌘I', disabled: !desktop.selected.length, action: () => desktop.selected.forEach((id) => openApp('info', { id })) },
				sep,
				{ label: 'Close Window', shortcut: '⌘W', disabled: !f, action: () => f && wm.requestClose(f.id) }
			]
		},
		{
			id: 'edit',
			label: 'Edit',
			items: [
				{ label: 'Undo', shortcut: '⌘Z', disabled: true },
				{ label: 'Redo', shortcut: '⇧⌘Z', disabled: true },
				sep,
				{ label: 'Copy', shortcut: '⌘C', action: () => document.execCommand('copy') },
				{ label: 'Select All', shortcut: '⌘A', action: () => desktop.select(desktopItems.map((d) => d.id)) }
			]
		},
		{
			id: 'view',
			label: 'View',
			items: [
				{ label: 'as Icons', checked: isFinder && view === 'icons', disabled: !isFinder, action: () => setView('icons') },
				{ label: 'as List', checked: isFinder && view === 'list', disabled: !isFinder, action: () => setView('list') },
				{ label: 'as Gallery', checked: isFinder && view === 'gallery', disabled: !isFinder, action: () => setView('gallery') },
				sep,
				{ label: 'Show Launchpad', action: openLaunchpad },
				{ label: 'Show Spotlight', shortcut: '⌘K', action: () => (system.spotlight = true) },
				sep,
				{ label: f?.state === 'max' ? 'Exit Full Screen' : 'Enter Full Screen', shortcut: '⌃⌘F', disabled: !f, action: () => f && wm.requestMaximize(f.id) }
			]
		},
		{
			id: 'go',
			label: 'Go',
			items: [
				{ label: 'Desktop', shortcut: '⇧⌘D', action: () => openPath('desktop') },
				{ label: 'Projects', action: () => openPath('projects') },
				{ label: 'Client Work', action: () => openPath('clients') },
				{ label: 'Design', action: () => openApp('photos') },
				{ label: 'Experience', action: () => openPath('experience') },
				{ label: 'Stack', action: () => openPath('stack') },
				{ label: 'Downloads', shortcut: '⌥⌘L', action: () => openPath('downloads') },
				{ label: 'Applications', shortcut: '⇧⌘A', action: () => openPath('applications') }
			]
		},
		{
			id: 'window',
			label: 'Window',
			items: [
				{ label: 'Minimize', shortcut: '⌘M', disabled: !f, action: () => f && wm.requestMinimize(f.id) },
				{ label: 'Zoom', disabled: !f, action: () => f && wm.requestMaximize(f.id) },
				{ label: 'Cycle Through Windows', shortcut: '⌘`', action: () => wm.cycle() },
				sep,
				{
					label: 'Bring All to Front',
					action: () => wm.list.filter((w) => w.state === 'min').forEach((w) => wm.requestRestore(w.id))
				},
				...(wm.list.length ? [sep] : []),
				...wm.list
					.filter((w) => w.state !== 'closing')
					.map((w) => ({
						label: w.title,
						checked: w.id === wm.focusedId,
						action: () => (w.state === 'min' ? wm.requestRestore(w.id) : wm.focus(w.id))
					}))
			]
		},
		{
			id: 'help',
			label: 'Help',
			items: [
				{ label: 'Keyboard Shortcuts', action: () => openApp('textedit', { doc: 'shortcuts' }) },
				{ label: `Message ${site.brand}`, action: () => openApp('messages') },
				sep,
				{ label: 'GitHub', action: () => window.open(site.github, '_blank', 'noopener') },
				{ label: 'LinkedIn', action: () => window.open(site.linkedin, '_blank', 'noopener') },
				{ label: 'View Classic Site', action: () => (location.href = '/classic') }
			]
		}
	];
}
