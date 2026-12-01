/**
 * Window manager: every open window, its geometry, stacking and state. Geometry persists per window key in
 * localStorage. Animations live in Window.svelte; it registers a handle here so `requestClose` etc. can play
 * them before the state changes.
 */
import { apps, type AppId } from '../apps/registry.ts';
import { system } from './system.svelte.ts';

export type WinState = 'normal' | 'min' | 'max' | 'closing';
export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}
export interface Win extends Rect {
	id: string;
	app: AppId;
	key: string;
	title: string;
	props: Record<string, unknown>;
	z: number;
	state: WinState;
	/** Screen rect the window grows out of (Dock or desktop icon). */
	origin: DOMRect | null;
	/** Geometry to return to after un-maximizing. */
	prev: Rect | null;
	/** Minimized from a maximized state. */
	wasMax: boolean;
}
export interface WinHandle {
	close(): void;
	minimize(): void;
	restore(): void;
	maximize(): void;
}

export const MENUBAR_H = 28;
export const DOCK_RESERVE = 84;
const STORE = 'nv-os-wins';

let seq = 0;

class WindowManager {
	list = $state<Win[]>([]);
	focusedId = $state<string | null>(null);
	handles = new Map<string, WinHandle>();
	private zTop = 10;
	private saved: Record<string, Rect> = {};

	constructor() {
		if (typeof window === 'undefined') return;
		try {
			this.saved = JSON.parse(localStorage.getItem(STORE) ?? '{}');
		} catch {
			this.saved = {};
		}
	}

	get focused(): Win | null {
		return this.list.find((w) => w.id === this.focusedId && w.state !== 'min' && w.state !== 'closing') ?? null;
	}

	/** Usable area between the menu bar and the Dock. */
	workArea(): Rect {
		const vw = window.innerWidth;
		const vh = window.innerHeight;
		return { x: 0, y: MENUBAR_H, w: vw, h: vh - MENUBAR_H - DOCK_RESERVE };
	}

	open(app: AppId, opts: { props?: Record<string, unknown>; origin?: DOMRect | null } = {}): Win {
		const def = apps[app];
		const props = opts.props ?? {};
		const key = def.key ? def.key(props) : app;
		system.launchpad = false;
		system.spotlight = false;

		const existing = this.list.find((w) => w.key === key && w.state !== 'closing');
		if (existing) {
			if (opts.props) existing.props = { ...existing.props, ...props };
			if (existing.state === 'min') this.requestRestore(existing.id);
			this.focus(existing.id);
			return existing;
		}

		const area = this.workArea();
		const [dw, dh] = def.size;
		const w = Math.min(dw, area.w - 24);
		const h = Math.min(dh, area.h - 16);
		// New windows cascade from the upper left of the work area, like Finder does, so each title bar stays visible.
		const n = this.list.filter((x) => x.state !== 'closing' && x.state !== 'min').length % 7;
		const saved = this.saved[key];
		const baseX = Math.max(16, Math.round(area.w * 0.09));
		const baseY = area.y + 22;
		let rect: Rect = saved ? { ...saved } : { x: baseX + n * 72, y: baseY + n * 40, w, h };
		rect = this.clamp(rect);

		const win: Win = {
			id: `w${++seq}`,
			app,
			key,
			title: def.name,
			props,
			...rect,
			z: ++this.zTop,
			state: 'normal',
			origin: opts.origin ?? null,
			prev: null,
			wasMax: false
		};
		this.list.push(win);
		this.focusedId = win.id;
		return this.list[this.list.length - 1];
	}

	clamp(r: Rect): Rect {
		const vw = window.innerWidth;
		const vh = window.innerHeight;
		const w = Math.min(r.w, vw);
		const h = Math.min(r.h, vh - MENUBAR_H);
		return {
			w,
			h,
			x: Math.min(Math.max(r.x, 0), Math.max(0, vw - w)),
			y: Math.min(Math.max(r.y, MENUBAR_H), Math.max(MENUBAR_H, vh - h))
		};
	}

	get(id: string) {
		return this.list.find((w) => w.id === id);
	}

	focus(id: string) {
		const w = this.get(id);
		if (!w) return;
		if (w.z !== this.zTop) w.z = ++this.zTop;
		this.focusedId = id;
	}

	patch(id: string, p: Partial<Win>) {
		const w = this.get(id);
		if (w) Object.assign(w, p);
	}

	/** Maximized rect: fills the space between the menu bar and the Dock, with a small inset. */
	maxRect(): Rect {
		const a = this.workArea();
		return { x: 6, y: a.y + 6, w: a.w - 12, h: a.h - 6 };
	}

	setTitle(id: string, title: string) {
		const w = this.get(id);
		if (w) w.title = title;
	}

	setGeom(id: string, g: Partial<Rect>, persist = true) {
		const w = this.get(id);
		if (!w) return;
		Object.assign(w, g);
		if (persist && w.state === 'normal') {
			this.saved[w.key] = { x: w.x, y: w.y, w: w.w, h: w.h };
			try {
				localStorage.setItem(STORE, JSON.stringify(this.saved));
			} catch {
				/* storage blocked */
			}
		}
	}

	requestClose(id: string) {
		const h = this.handles.get(id);
		if (h) h.close();
		else this.remove(id);
	}
	requestMinimize(id: string) {
		this.handles.get(id)?.minimize();
	}
	requestRestore(id: string) {
		const h = this.handles.get(id);
		if (h) h.restore();
		this.focus(id);
	}
	requestMaximize(id: string) {
		this.handles.get(id)?.maximize();
	}

	remove(id: string) {
		this.list = this.list.filter((w) => w.id !== id);
		this.handles.delete(id);
		if (this.focusedId === id) this.focusTop();
	}

	focusTop() {
		const top = this.list.filter((w) => w.state !== 'min' && w.state !== 'closing').sort((a, b) => b.z - a.z)[0];
		this.focusedId = top?.id ?? null;
	}

	/** ⌘` : bring the back-most visible window to the front. */
	cycle() {
		const vis = this.list.filter((w) => w.state !== 'min' && w.state !== 'closing').sort((a, b) => a.z - b.z);
		if (vis.length > 1) this.focus(vis[0].id);
	}

	closeAll() {
		for (const w of [...this.list]) this.remove(w.id);
	}
}

export const wm = new WindowManager();
