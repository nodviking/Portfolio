<script lang="ts">
	/**
	 * macOS 27 unified toolbar: traffic lights (when there's no sidebar), title, the app's own buttons and search,
	 * all in one glass bar. Double-click zooms. The bar is a drag handle.
	 */
	import type { Win } from '../stores/windows.svelte.ts';
	import { wm } from '../stores/windows.svelte.ts';
	import type { Chrome } from './context.svelte.ts';
	import TrafficLights from './TrafficLights.svelte';

	let { win, chrome, focused, lights }: { win: Win; chrome: Chrome; focused: boolean; lights: boolean } = $props();
	const title = $derived(chrome.title ?? win.title);
</script>

<header
	class="toolbar"
	class:overlay={chrome.overlay}
	data-drag-handle
	role="toolbar"
	aria-label="{title} toolbar"
	tabindex="-1"
	ondblclick={(e) => {
		if (!(e.target as HTMLElement).closest('button, input, a')) wm.requestMaximize(win.id);
	}}
>
	{#if lights}
		<TrafficLights id={win.id} {focused} />
	{/if}
	{#if !chrome.hideTitle}
		<div class="title-wrap">
			<h2 class="title">{title}</h2>
			{#if chrome.subtitle}<p class="subtitle">{chrome.subtitle}</p>{/if}
		</div>
	{/if}
	{#if chrome.toolbar}
		<div class="tools">{@render chrome.toolbar()}</div>
	{/if}
</header>

<style>
	.toolbar {
		position: absolute;
		inset: 0 0 auto 0;
		z-index: 3;
		height: 52px;
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 0 12px 0 18px;
		background: color-mix(in oklab, var(--glass-base) calc(min(1, var(--_tint) + 0.35) * 80%), transparent);
		backdrop-filter: blur(24px) saturate(180%);
		box-shadow: 0 0.5px 0 var(--hairline);
		outline: none;
	}
	.toolbar.overlay {
		background: linear-gradient(to bottom, color-mix(in oklab, var(--glass-base) 55%, transparent), transparent);
		box-shadow: none;
		backdrop-filter: none;
	}
	.title-wrap {
		min-width: 0;
		flex: 0 1 auto;
	}
	.title {
		margin: 0;
		font-size: 15px;
		font-weight: 650;
		letter-spacing: -0.23px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: var(--text);
	}
	.subtitle {
		margin: 0;
		font-size: 11px;
		color: var(--text-2);
		white-space: nowrap;
	}
	.tools {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 8px;
	}
	:global(.win:not(.focused)) .title {
		color: var(--text-2);
	}
</style>
