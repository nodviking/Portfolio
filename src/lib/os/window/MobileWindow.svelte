<script lang="ts">
	/**
	 * iOS-style full-screen app (< 768 px). Zooms out of the icon it was opened from and back into it on close.
	 * The app's sidebar becomes a horizontal chip row; its toolbar sits in the header.
	 */
	import { onMount, type Component } from 'svelte';
	import { apps, type AppProps } from '../apps/registry.ts';
	import { gsap, reducedMotion, SPRING } from '../motion/springs.ts';
	import { wm, type Win } from '../stores/windows.svelte.ts';
	import { createChrome } from './context.svelte.ts';

	let { win }: { win: Win } = $props();
	const chrome = createChrome();
	let el: HTMLElement;
	let App = $state<Component<AppProps> | null>(null);
	$effect(() => {
		let live = true;
		apps[win.app].load().then((m) => live && (App = m.default));
		return () => (live = false);
	});

	const fromIcon = () => {
		const o = win.origin;
		if (!o) return { x: 0, y: 40, scaleX: 0.9, scaleY: 0.9, borderRadius: 40 };
		return {
			x: o.left + o.width / 2 - innerWidth / 2,
			y: o.top + o.height / 2 - innerHeight / 2,
			scaleX: o.width / innerWidth,
			scaleY: o.height / innerHeight,
			borderRadius: 60
		};
	};

	function close() {
		if (win.state === 'closing') return;
		wm.patch(win.id, { state: 'closing' });
		const done = () => wm.remove(win.id);
		if (reducedMotion()) return void gsap.to(el, { opacity: 0, duration: 0.15, onComplete: done });
		gsap.to(el, { ...fromIcon(), opacity: 0, duration: 0.38, ease: 'power3.inOut', onComplete: done });
	}

	onMount(() => {
		wm.handles.set(win.id, { close, minimize: close, restore: () => {}, maximize: () => {} });
		if (reducedMotion()) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15 });
		else gsap.fromTo(el, { ...fromIcon(), opacity: 0.4 }, { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, opacity: 1, ...SPRING.window });
		return () => wm.handles.delete(win.id);
	});
</script>

<div class="mwin" bind:this={el} style:z-index={win.z} role="dialog" aria-label={win.title} tabindex="-1">
	<header class="bar">
		<button class="done" onclick={close}>
			<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2 2 8l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
			Home
		</button>
		<h2>{chrome.title ?? win.title}</h2>
		<span class="spacer"></span>
	</header>
	{#if chrome.toolbar}<div class="tools">{@render chrome.toolbar()}</div>{/if}
	{#if chrome.sidebar}<nav class="chips" aria-label="Sections">{@render chrome.sidebar()}</nav>{/if}
	<div class="content">
		{#if App}<App {win} props={win.props} />{/if}
	</div>
	<button class="home-ind" aria-label="Close {win.title}" onclick={close}><span></span></button>
</div>

<style>
	.mwin {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		background: var(--surface-solid);
		overflow: hidden;
		transform-origin: 50% 50%;
	}
	.bar {
		flex: none;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		height: 52px;
		padding: env(safe-area-inset-top) 10px 0;
		border-bottom: 0.5px solid var(--hairline);
	}
	h2 {
		margin: 0;
		font-size: 17px;
		font-weight: 600;
		letter-spacing: -0.43px;
		white-space: nowrap;
	}
	.done {
		justify-self: start;
		display: flex;
		align-items: center;
		gap: 4px;
		border: 0;
		background: none;
		color: var(--accent);
		font-size: 17px;
		letter-spacing: -0.43px;
		padding: 8px 4px;
	}
	.tools {
		flex: none;
		display: flex;
		gap: 8px;
		padding: 8px 12px;
		overflow-x: auto;
		border-bottom: 0.5px solid var(--hairline);
	}
	.chips {
		flex: none;
		display: flex;
		gap: 6px;
		padding: 8px 12px;
		overflow-x: auto;
		scrollbar-width: none;
		border-bottom: 0.5px solid var(--hairline);
	}
	/* Sidebar markup turns into chips. */
	.chips :global(h3),
	.chips :global(.sb-head) {
		display: none;
	}
	.chips :global(ul) {
		display: contents;
	}
	.chips :global(li) {
		list-style: none;
		flex: none;
	}
	.chips :global(.sb-item) {
		white-space: nowrap;
		border-radius: 999px !important;
		background: var(--surface-3);
		padding: 6px 12px !important;
	}
	.content {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
	.home-ind {
		position: absolute;
		left: 50%;
		bottom: 0;
		translate: -50% 0;
		width: 160px;
		height: 24px;
		border: 0;
		background: none;
		display: grid;
		place-items: center;
		padding-bottom: env(safe-area-inset-bottom);
	}
	.home-ind span {
		width: 134px;
		height: 5px;
		border-radius: 3px;
		background: var(--text);
		opacity: 0.6;
	}
</style>
