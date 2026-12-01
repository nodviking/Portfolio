/**
 * Lets an app hand its toolbar and sidebar to the window chrome, so the unified toolbar (title + buttons +
 * search in one glass bar) and the edge-to-edge sidebar are drawn by Window.svelte, not by every app.
 *
 *   const chrome = useChrome();
 *   chrome.toolbar = toolbar;   // a {#snippet toolbar()} defined in the app
 *   chrome.sidebar = sidebar;
 */
import { getContext, setContext, type Snippet } from 'svelte';

export interface Chrome {
	toolbar: Snippet | null;
	sidebar: Snippet | null;
	sidebarWidth: number;
	/** Title shown in the toolbar; defaults to the window title. */
	title: string | null;
	subtitle: string | null;
	/** Toolbar sits over the content (photos, previews) instead of above it. */
	overlay: boolean;
	/** Hide the title (when the toolbar carries its own, e.g. Safari's address field). */
	hideTitle: boolean;
}

const KEY = Symbol('chrome');

export function createChrome(): Chrome {
	const c = $state<Chrome>({ toolbar: null, sidebar: null, sidebarWidth: 200, title: null, subtitle: null, overlay: false, hideTitle: false });
	setContext(KEY, c);
	return c;
}

export function useChrome(): Chrome {
	return getContext<Chrome>(KEY);
}
