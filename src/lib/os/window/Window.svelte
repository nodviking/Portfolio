<script lang="ts">
	/**
	 * One app window. Owns every window animation:
	 *  - open: grows out of the source rect (Dock / folder icon) with the window spring,
	 *  - drag: GSAP Draggable + InertiaPlugin (flung windows glide, then settle inside the screen),
	 *  - resize: all edges and corners,
	 *  - zoom: FLIP between the two rects (transform only),
	 *  - minimize: genie into the Dock slot; restore plays it backwards,
	 *  - close: 0.92 scale + fade, 180 ms.
	 * The outer element carries position (Draggable's transform); the inner one carries the effect transforms.
	 */
	import { onMount, tick, type Component } from 'svelte';
	import { apps, type AppProps } from '../apps/registry.ts';
	import { genie } from '../motion/genie.ts';
	import { Draggable, gsap, reducedMotion, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import { MENUBAR_H, wm, type Rect, type Win } from '../stores/windows.svelte.ts';
	import { createChrome } from './context.svelte.ts';
	import Toolbar from './Toolbar.svelte';
	import TrafficLights from './TrafficLights.svelte';

	let { win }: { win: Win } = $props();

	const def = $derived(apps[win.app]);
	const chrome = createChrome();
	const focused = $derived(wm.focusedId === win.id);
	let posEl: HTMLElement;
	let animEl: HTMLElement;
	let hidden = $state(false);
	let App = $state<Component<AppProps> | null>(null);

	$effect(() => {
		let live = true;
		def.load().then((m) => live && (App = m.default));
		return () => (live = false);
	});

	const vw = () => window.innerWidth;
	const vh = () => window.innerHeight;
	const bounds = () => ({
		minX: 0,
		minY: MENUBAR_H,
		maxX: Math.max(0, vw() - win.w),
		maxY: Math.max(MENUBAR_H, vh() - win.h)
	});

	/** Read Draggable's transform back into the store. */
	function sync(persist = true) {
		wm.setGeom(win.id, { x: Math.round(Number(gsap.getProperty(posEl, 'x'))), y: Math.round(Number(gsap.getProperty(posEl, 'y'))) }, persist);
	}

	// ---------- open / close ----------
	function playOpen() {
		gsap.set(posEl, { x: win.x, y: win.y });
		if (reducedMotion()) {
			gsap.fromTo(animEl, { opacity: 0 }, { opacity: 1, duration: 0.15 });
			return;
		}
		const o = win.origin;
		const from = o
			? { x: o.left + o.width / 2 - (win.x + win.w / 2), y: o.top + o.height / 2 - (win.y + win.h / 2), scale: 0.2 }
			: { x: 0, y: 14, scale: 0.94 };
		gsap.set(animEl, { willChange: 'transform, opacity', transformOrigin: '50% 50%' });
		gsap.fromTo(animEl, { ...from }, { x: 0, y: 0, scale: 1, ...SPRING.window, onComplete: () => gsap.set(animEl, { clearProps: 'willChange,transform' }) });
		gsap.fromTo(animEl, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
	}

	function close() {
		if (win.state === 'closing') return;
		wm.patch(win.id, { state: 'closing' });
		wm.focusTop();
		const done = () => wm.remove(win.id);
		if (reducedMotion()) return void gsap.to(animEl, { opacity: 0, duration: 0.15, onComplete: done });
		gsap.to(animEl, { scale: 0.92, opacity: 0, duration: 0.18, ease: 'power2.in', willChange: 'transform, opacity', onComplete: done });
	}

	// ---------- minimize / restore ----------
	const dockSlot = () =>
		(document.querySelector(`[data-dock-win="${win.id}"]`) ?? document.querySelector(`[data-dock-app="${win.app}"]`))?.getBoundingClientRect() ??
		new DOMRect(vw() / 2 - 24, vh() - 60, 48, 48);

	async function minimize() {
		if (win.state === 'min' || win.state === 'closing' || system.mobile) return;
		wm.patch(win.id, { wasMax: win.state === 'max', state: 'min' });
		wm.focusTop();
		await tick(); // let the Dock render this window's slot
		if (reducedMotion()) {
			await gsap.to(animEl, { opacity: 0, duration: 0.15 });
		} else {
			await genie(animEl, dockSlot());
		}
		hidden = true;
	}

	async function restore() {
		if (win.state !== 'min') return;
		const slot = dockSlot();
		hidden = false;
		wm.patch(win.id, { state: win.wasMax ? 'max' : 'normal' });
		gsap.set(animEl, { clearProps: 'transform,clipPath,opacity' });
		if (reducedMotion()) {
			gsap.fromTo(animEl, { opacity: 0 }, { opacity: 1, duration: 0.15 });
			return;
		}
		await genie(animEl, slot, true);
	}

	// ---------- zoom (FLIP) ----------
	async function maximize() {
		if (win.state === 'min' || win.state === 'closing' || system.mobile) return;
		const from: Rect = { x: win.x, y: win.y, w: win.w, h: win.h };
		let to: Rect;
		if (win.state === 'max') {
			to = wm.clamp(win.prev ?? { x: from.x + 60, y: from.y + 40, w: def.size[0], h: def.size[1] });
			wm.patch(win.id, { state: 'normal' });
			wm.setGeom(win.id, to);
		} else {
			to = wm.maxRect();
			wm.patch(win.id, { prev: from, state: 'max' });
			wm.setGeom(win.id, to, false);
		}
		gsap.set(posEl, { x: to.x, y: to.y });
		await tick();
		if (reducedMotion()) return;
		gsap.fromTo(
			animEl,
			{ x: from.x - to.x, y: from.y - to.y, scaleX: from.w / to.w, scaleY: from.h / to.h, transformOrigin: '0 0', willChange: 'transform' },
			{ x: 0, y: 0, scaleX: 1, scaleY: 1, ...SPRING.window, onComplete: () => gsap.set(animEl, { clearProps: 'transform,willChange' }) }
		);
	}

	// ---------- drag ----------
	let drag: Draggable | null = null;
	function makeDraggable() {
		drag?.kill();
		const triggers = Array.from(posEl.querySelectorAll<HTMLElement>('[data-drag-handle]'));
		drag = Draggable.create(posEl, {
			type: 'x,y',
			trigger: triggers,
			inertia: true,
			edgeResistance: 0.85,
			bounds: bounds(),
			dragClickables: false,
			clickableTest: (el: Element) => !!el.closest('button, a, input, textarea, select, [data-no-drag]'),
			allowContextMenu: true,
			zIndexBoost: false,
			onPress() {
				wm.focus(win.id);
				this.applyBounds(bounds());
			},
			onDragStart: () => {
				gsap.set(posEl, { willChange: 'transform' });
				moving(true);
			},
			onDragEnd() {
				if (!this.tween?.isActive()) settle();
			},
			onThrowComplete: settle
		})[0];
		drag.enabled(win.state !== 'max');
	}
	function settle() {
		gsap.set(posEl, { willChange: 'auto' });
		moving(false);
		sync();
	}
	/** While a window moves, the Dock / menu bar drop their SVG refraction (plain blur is far cheaper per frame). */
	const moving = (on: boolean) => document.documentElement.classList.toggle('os-moving', on);

	$effect(() => {
		// Re-bind when the sidebar appears (it carries a second drag handle) or the zoom state changes.
		void chrome.sidebar;
		void chrome.toolbar;
		if (system.mobile) return;
		tick().then(makeDraggable);
		return () => drag?.kill();
	});
	$effect(() => {
		drag?.enabled(win.state !== 'max');
	});

	// ---------- resize ----------
	const MIN = $derived(def.min ?? [320, 220]);
	function startResize(e: PointerEvent, dir: string) {
		if (win.state === 'max') return;
		e.preventDefault();
		e.stopPropagation();
		wm.focus(win.id);
		const start = { x: win.x, y: win.y, w: win.w, h: win.h, px: e.clientX, py: e.clientY };
		const target = e.currentTarget as HTMLElement;
		target.setPointerCapture(e.pointerId);
		moving(true);
		const move = (ev: PointerEvent) => {
			const dx = ev.clientX - start.px;
			const dy = ev.clientY - start.py;
			let { x, y, w, h } = start;
			if (dir.includes('e')) w = Math.min(Math.max(MIN[0], start.w + dx), vw() - start.x);
			if (dir.includes('s')) h = Math.min(Math.max(MIN[1], start.h + dy), vh() - start.y);
			if (dir.includes('w')) {
				w = Math.max(MIN[0], start.w - dx);
				x = start.x + start.w - w;
				if (x < 0) {
					w += x;
					x = 0;
				}
			}
			if (dir.includes('n')) {
				h = Math.max(MIN[1], start.h - dy);
				y = start.y + start.h - h;
				if (y < MENUBAR_H) {
					h -= MENUBAR_H - y;
					y = MENUBAR_H;
				}
			}
			gsap.set(posEl, { x, y });
			wm.setGeom(win.id, { x, y, w, h }, false);
		};
		const up = () => {
			target.removeEventListener('pointermove', move);
			target.removeEventListener('pointerup', up);
			target.removeEventListener('pointercancel', up);
			moving(false);
			wm.setGeom(win.id, {});
		};
		target.addEventListener('pointermove', move);
		target.addEventListener('pointerup', up);
		target.addEventListener('pointercancel', up);
	}

	function onViewportResize() {
		if (win.state === 'max') {
			wm.setGeom(win.id, wm.maxRect(), false);
		} else {
			const r = wm.clamp(win);
			wm.setGeom(win.id, r, false);
		}
		gsap.set(posEl, { x: win.x, y: win.y });
	}

	onMount(() => {
		wm.handles.set(win.id, { close, minimize, restore, maximize });
		playOpen();
		posEl.focus({ preventScroll: true });
		return () => wm.handles.delete(win.id);
	});

	const edges = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
</script>

<svelte:window onresize={onViewportResize} />

<div
	bind:this={posEl}
	class="win-pos"
	class:is-hidden={hidden}
	style:width="{win.w}px"
	style:height="{win.h}px"
	style:z-index={win.z}
	role="dialog"
	aria-label={win.title}
	tabindex="-1"
	onpointerdowncapture={() => wm.focus(win.id)}
	onfocusin={() => wm.focus(win.id)}
>
	<div bind:this={animEl} class="win squircle" class:focused class:max={win.state === 'max'}>
		{#if chrome.sidebar}
			<aside class="sidebar" style:width="{chrome.sidebarWidth}px">
				<div class="sb-top" data-drag-handle>
					<TrafficLights id={win.id} {focused} />
				</div>
				<div class="sb-body scroll">{@render chrome.sidebar()}</div>
			</aside>
		{/if}
		<div class="main">
			<Toolbar {win} {chrome} {focused} lights={!chrome.sidebar} />
			<div class="content" class:under={chrome.overlay}>
				{#if App}
					<App {win} props={win.props} />
				{:else}
					<div class="loading" aria-label="Loading"><span></span></div>
				{/if}
			</div>
		</div>
		{#if win.state !== 'max'}
			{#each edges as dir (dir)}
				<div class="rz rz-{dir}" aria-hidden="true" onpointerdown={(e) => startResize(e, dir)}></div>
			{/each}
		{/if}
	</div>
</div>

<style>
	.win-pos {
		position: absolute;
		left: 0;
		top: 0;
		outline: none;
		contain: layout style;
	}
	.win-pos.is-hidden {
		visibility: hidden;
		pointer-events: none;
	}
	.win {
		--_tint: var(--glass-tint);
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		border-radius: var(--r-window);
		background: var(--surface-solid);
		box-shadow:
			0 30px 80px -20px rgb(0 0 0 / 0.55),
			0 12px 30px -12px rgb(0 0 0 / 0.35),
			0 0 0 0.5px rgb(0 0 0 / 0.45),
			inset 0 0 0 1px var(--glass-edge);
		transition: box-shadow 0.25s var(--ease-out);
	}
	.win:not(.focused) {
		--_tint: min(1, calc(var(--glass-tint) + 0.1));
		box-shadow:
			0 16px 40px -18px rgb(0 0 0 / 0.4),
			0 0 0 0.5px rgb(0 0 0 / 0.35),
			inset 0 0 0 1px var(--glass-edge);
	}
	.win.max {
		border-radius: 18px;
	}
	.sidebar {
		position: relative;
		z-index: 4;
		flex: none;
		display: flex;
		flex-direction: column;
		border-radius: var(--r-window) 0 0 var(--r-window);
		background: color-mix(in oklab, var(--glass-base) calc(var(--_tint) * 70% + 12%), transparent);
		backdrop-filter: blur(30px) saturate(180%);
		box-shadow: inset -0.5px 0 0 var(--hairline);
	}
	/* The body (.main) is opaque; the sidebar shows the desktop through glass, so the frame itself is clear. */
	.win:has(.sidebar) {
		background: transparent;
	}
	.sb-top {
		height: 52px;
		display: flex;
		align-items: center;
		padding: 0 18px;
		flex: none;
	}
	.sb-body {
		flex: 1;
		min-height: 0;
		padding: 0 10px 12px;
	}
	.main {
		position: relative;
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		background: var(--surface-solid);
		border-radius: 0 var(--r-window) var(--r-window) 0;
		overflow: hidden;
	}
	.win:not(:has(.sidebar)) .main {
		border-radius: var(--r-window);
	}
	.win.max .main,
	.win.max .sidebar {
		border-radius: 0;
	}
	.win.max:not(:has(.sidebar)) .main {
		border-radius: 18px;
	}
	.content {
		position: relative;
		flex: 1;
		min-height: 0;
		padding-top: 52px;
		display: flex;
		flex-direction: column;
	}
	.content.under {
		padding-top: 0;
	}
	.loading {
		flex: 1;
		display: grid;
		place-items: center;
	}
	.loading span {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		border: 2px solid var(--text-3);
		border-top-color: transparent;
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
	.rz {
		position: absolute;
		z-index: 6;
	}
	.rz-n,
	.rz-s {
		left: 12px;
		right: 12px;
		height: 8px;
		cursor: ns-resize;
	}
	.rz-n {
		top: -4px;
	}
	.rz-s {
		bottom: -4px;
	}
	.rz-e,
	.rz-w {
		top: 12px;
		bottom: 12px;
		width: 8px;
		cursor: ew-resize;
	}
	.rz-e {
		right: -4px;
	}
	.rz-w {
		left: -4px;
	}
	.rz-ne,
	.rz-nw,
	.rz-se,
	.rz-sw {
		width: 16px;
		height: 16px;
	}
	.rz-ne {
		top: -4px;
		right: -4px;
		cursor: nesw-resize;
	}
	.rz-sw {
		bottom: -4px;
		left: -4px;
		cursor: nesw-resize;
	}
	.rz-nw {
		top: -4px;
		left: -4px;
		cursor: nwse-resize;
	}
	.rz-se {
		bottom: -4px;
		right: -4px;
		cursor: nwse-resize;
	}
</style>
