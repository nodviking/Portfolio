<script lang="ts">
	/**
	 * The whole desktop: boot → lock → desktop, plus every overlay and the global keyboard shortcuts.
	 * Mounted client-side only (see src/routes/(os)/+page.svelte); the prerendered page carries a readable fallback.
	 */
	import { onDestroy } from 'svelte';
	import { openLaunchpad, openPath } from './actions.ts';
	import Launchpad from './apps/Launchpad/Launchpad.svelte';
	import Boot from './shell/Boot.svelte';
	import ControlCenter from './shell/ControlCenter.svelte';
	import Desktop from './shell/Desktop.svelte';
	import Dock from './shell/Dock.svelte';
	import Lock from './shell/Lock.svelte';
	import MenuBar from './shell/MenuBar.svelte';
	import MobileHome from './shell/MobileHome.svelte';
	import Spotlight from './shell/Spotlight.svelte';
	import Wallpaper from './shell/Wallpaper.svelte';
	import { system } from './stores/system.svelte.ts';
	import { wm } from './stores/windows.svelte.ts';
	import Window from './window/Window.svelte';

	// Read storage + media queries before anything decides whether to boot (client-only component).
	onDestroy(system.init());

	let bootShown = $state(system.phase === 'boot');
	let lockShown = $state(false);
	$effect(() => {
		if (system.phase === 'lock') lockShown = true;
	});
	$effect(() => {
		document.documentElement.style.setProperty('--glass-tint', system.glassTint.toFixed(2));
	});

	function onkeydown(e: KeyboardEvent) {
		if (system.phase === 'sleep') return void (system.phase = 'lock');
		if (system.phase !== 'desktop') return;
		const cmd = e.metaKey || e.ctrlKey;
		const k = e.key.toLowerCase();
		const f = wm.focused;
		// Browsers keep ⌘W / ⌘M / ⌘` for themselves on most platforms, so ⌥ works as a fallback modifier.
		const mod = cmd || e.altKey;
		let handled = true;
		if (cmd && (k === 'k' || e.code === 'Space')) system.spotlight = !system.spotlight;
		else if (e.ctrlKey && e.metaKey && k === 'q') system.lock();
		else if (e.ctrlKey && e.metaKey && k === 'f' && f) wm.requestMaximize(f.id);
		else if (mod && e.code === 'KeyW' && f) wm.requestClose(f.id);
		else if (mod && e.code === 'KeyM' && f) wm.requestMinimize(f.id);
		else if (mod && e.code === 'Backquote') wm.cycle();
		else if (cmd && e.shiftKey && k === 'd') openPath('desktop');
		else if (e.altKey && e.code === 'KeyN') openPath('desktop');
		else if (e.key === 'F4') openLaunchpad();
		else if (cmd && k === ',') system.controlCenter = true;
		else if (e.key === 'Escape' && (system.spotlight || system.controlCenter)) system.closeOverlays();
		else handled = false;
		if (handled) e.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

<!-- Refraction for the Dock and menu bar (used through backdrop-filter in Chromium only; see os.css). -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
	<filter id="os-refract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
		<feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="1" seed="7" result="n" />
		<feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
	</filter>
</svg>

{#if system.mobile}
	<MobileHome />
{:else}
	<div class="stage" class:zoomed={system.launchpad} inert={system.phase !== 'desktop' || system.launchpad}>
		<Wallpaper />
		<Desktop />
		<div class="windows">
			{#each wm.list as win (win.id)}
				<Window {win} />
			{/each}
		</div>
	</div>
	<div inert={system.phase !== 'desktop'}>
		<MenuBar />
		<Dock />
	</div>
	{#if system.controlCenter}<ControlCenter />{/if}
	{#if system.spotlight}<Spotlight />{/if}
	{#if system.launchpad}<Launchpad />{/if}
{/if}

{#if lockShown}
	<Lock ondone={() => (lockShown = false)} />
{/if}
{#if system.phase === 'sleep'}
	<button class="sleep" aria-label="Wake" onclick={() => (system.phase = 'lock')} onkeydown={() => (system.phase = 'lock')}></button>
{/if}
{#if bootShown}
	<Boot ondone={() => (bootShown = false)} />
{/if}

<!-- Shortcut for keyboard users to skip straight to the Dock. -->
<a class="skip sr-only" href="#dock" onclick={(e) => (e.preventDefault(), document.querySelector<HTMLElement>('[aria-label="Dock"] button')?.focus())}>Skip to Dock</a>

<style>
	.stage {
		position: fixed;
		inset: 0;
		transition:
			transform 0.5s var(--ease-out),
			filter 0.5s var(--ease-out);
	}
	.stage.zoomed {
		transform: scale(0.94);
		filter: blur(6px);
	}
	.windows {
		position: fixed;
		inset: 0;
		z-index: 10;
		pointer-events: none;
	}
	.windows > :global(*) {
		pointer-events: auto;
	}
	.sleep {
		position: fixed;
		inset: 0;
		z-index: 1001;
		border: 0;
		background: #000;
		animation: sleep 0.6s var(--ease-out) both;
		cursor: none;
	}
	@keyframes sleep {
		from {
			opacity: 0;
		}
	}
	.skip:focus {
		position: fixed;
		z-index: 2000;
		top: 36px;
		left: 8px;
		width: auto;
		height: auto;
		clip: auto;
		padding: 6px 12px;
		border-radius: 8px;
		background: var(--accent);
		color: #fff;
	}
</style>
