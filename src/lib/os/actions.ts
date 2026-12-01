/** Small verbs shared by the shell, apps and Terminal: open an app, a folder, a file or a link. */
import type { AppId } from './apps/registry.ts';
import type { Open } from './fs.ts';
import { system } from './stores/system.svelte.ts';
import { wm } from './stores/windows.svelte.ts';
import { click } from './ui/sound.ts';

export const rectOf = (o?: Element | DOMRect | null) => (o instanceof Element ? o.getBoundingClientRect() : (o ?? null));

/** Dock icon rect for an app, so windows grow out of the Dock when nothing else is the source. */
const dockRect = (app: AppId) => document.querySelector(`[data-dock-app="${app}"]`)?.getBoundingClientRect() ?? null;

export function openApp(app: AppId, props?: Record<string, unknown>, origin?: Element | DOMRect | null) {
	click('open');
	window.dispatchEvent(new CustomEvent('os:launch', { detail: app }));
	return wm.open(app, { props, origin: rectOf(origin) ?? dockRect(app) });
}

export function openPath(path: string, origin?: Element | DOMRect | null) {
	return openApp('finder', { path }, origin);
}

export function openTarget(target: Open | undefined, origin?: Element | DOMRect | null) {
	if (!target) return;
	if ('href' in target) {
		window.open(target.href, '_blank', 'noopener,noreferrer');
		return;
	}
	openApp(target.app, target.props, origin);
}

export function openLaunchpad() {
	system.spotlight = false;
	system.controlCenter = false;
	system.launchpad = true;
}
