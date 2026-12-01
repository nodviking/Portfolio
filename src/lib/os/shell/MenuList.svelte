<script lang="ts">
	/** A dropdown / context menu panel. Arrow keys, Home/End, Enter and Escape work; disabled items are skipped. */
	import { onMount } from 'svelte';
	import { click } from '../ui/sound.ts';
	import type { MenuItem } from './menus.ts';

	let {
		items,
		label,
		onclose,
		onnav,
		instant = false,
		autofocus = false,
		style = ''
	}: {
		items: MenuItem[];
		label: string;
		onclose: (refocus?: boolean) => void;
		/** Left / right arrows: move to the neighbouring menu. */
		onnav?: (dir: -1 | 1) => void;
		instant?: boolean;
		autofocus?: boolean;
		style?: string;
	} = $props();

	let el: HTMLElement;
	const buttons = () => Array.from(el.querySelectorAll<HTMLButtonElement>('button[role^="menuitem"]:not(:disabled)'));

	onMount(() => {
		if (autofocus) buttons()[0]?.focus();
	});

	function onkeydown(e: KeyboardEvent) {
		const list = buttons();
		const i = list.indexOf(document.activeElement as HTMLButtonElement);
		const go = (n: number) => list[(n + list.length) % list.length]?.focus();
		if (e.key === 'ArrowDown') go(i + 1);
		else if (e.key === 'ArrowUp') go(i < 0 ? list.length - 1 : i - 1);
		else if (e.key === 'Home') go(0);
		else if (e.key === 'End') go(list.length - 1);
		else if (e.key === 'Escape') onclose(true);
		else if (e.key === 'ArrowLeft' && onnav) onnav(-1);
		else if (e.key === 'ArrowRight' && onnav) onnav(1);
		else return;
		e.preventDefault();
		e.stopPropagation();
	}

	function run(item: MenuItem) {
		if (item.disabled) return;
		click();
		onclose(false);
		item.action?.();
	}
</script>

<div class="menu glass" class:instant role="menu" aria-label={label} tabindex="-1" bind:this={el} {style} {onkeydown}>
	{#each items as item, i (i)}
		{#if item.sep}
			<div class="sep" role="separator"></div>
		{:else}
			<button
				role={item.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'}
				aria-checked={item.checked !== undefined ? item.checked : undefined}
				class="item"
				disabled={item.disabled}
				onclick={() => run(item)}
				onpointerenter={(e) => (e.currentTarget as HTMLElement).focus({ preventScroll: true })}
			>
				<span class="check" aria-hidden="true">{item.checked ? '✓' : ''}</span>
				<span class="label">{item.label}</span>
				{#if item.shortcut}<span class="kbd">{item.shortcut}</span>{/if}
			</button>
		{/if}
	{/each}
</div>

<style>
	.menu {
		--_tint: max(0.55, var(--glass-tint));
		min-width: 220px;
		padding: 5px;
		border-radius: var(--r-menu);
		transform-origin: top left;
		animation: pop 0.12s var(--ease-out);
		outline: none;
	}
	.menu.instant {
		animation: none;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}
	.item {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 4px;
		height: 24px;
		padding: 0 10px 0 4px;
		border: 0;
		border-radius: 6px;
		background: none;
		text-align: left;
		font-size: 13px;
		letter-spacing: -0.08px;
		color: var(--text);
		outline: none;
	}
	.item:focus,
	.item:hover:not(:disabled) {
		background: var(--accent);
		color: #fff;
	}
	.item:focus .kbd,
	.item:hover:not(:disabled) .kbd {
		color: rgb(255 255 255 / 0.8);
	}
	.item:disabled {
		color: var(--text-3);
	}
	.check {
		width: 16px;
		flex: none;
		text-align: center;
		font-size: 11px;
	}
	.label {
		flex: 1;
		white-space: nowrap;
	}
	.kbd {
		margin-left: 24px;
		color: var(--text-3);
		font-size: 12.5px;
		letter-spacing: 0.04em;
	}
	.sep {
		height: 1px;
		margin: 5px 10px;
		background: var(--hairline);
	}
</style>
