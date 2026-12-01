<script lang="ts">
	/**
	 * Control Center: the macOS 27 Liquid Glass appearance slider (Clear ↔ Tinted, drives --glass-tint on every
	 * glass surface), Dark Mode, Wallpaper (3), UI Sound (off by default) and Focus.
	 */
	import { onMount } from 'svelte';
	import { system, wallpapers } from '../stores/system.svelte.ts';
	import Glass from '../ui/Glass.svelte';

	let panel = $state<HTMLElement>();
	onMount(() => panel?.querySelector<HTMLElement>('input, button')?.focus());

	const swatch: Record<string, string> = {
		portrait: 'center / cover url(/wallpaper/portrait-thumb.webp)',
		'golden-gate': 'linear-gradient(135deg,#1a0b24,#ff6a2a 55%,#6b3cff)',
		bay: 'linear-gradient(135deg,#071a33,#1f6bff 55%,#35e0c8)',
		fog: 'linear-gradient(135deg,#2c2f36,#9aa0ab 55%,#e3e6eb)'
	};
</script>

<svelte:window
	onkeydown={(e) => e.key === 'Escape' && (system.controlCenter = false)}
	onpointerdown={(e) => {
		if (!(e.target as HTMLElement).closest('.cc, [aria-label="Control Center"]')) system.controlCenter = false;
	}}
/>

<Glass bind:el={panel} class="cc" role="dialog" aria-label="Control Center">
	<div class="grid">
		<button
			class="tile wide"
			class:on={system.appearance === 'dark'}
			aria-pressed={system.appearance === 'dark'}
			onclick={() => system.toggleAppearance()}
		>
			<span class="round" aria-hidden="true">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm0 1.4v10.2a5.1 5.1 0 0 1 0-10.2Z" /></svg>
			</span>
			<span><b>Dark Mode</b><small>{system.appearance === 'dark' ? 'On' : 'Off'}</small></span>
		</button>
		<button class="tile" class:on={system.focus} aria-pressed={system.focus} onclick={() => (system.focus = !system.focus)}>
			<span class="round" aria-hidden="true">
				<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><path d="M10.6 1.2A6.8 6.8 0 1 0 14.8 11 5.6 5.6 0 0 1 10.6 1.2Z" /></svg>
			</span>
			<span><b>Focus</b><small>{system.focus ? 'Icons hidden' : 'Off'}</small></span>
		</button>
		<button class="tile" class:on={system.sound} aria-pressed={system.sound} onclick={() => system.setSound(!system.sound)}>
			<span class="round" aria-hidden="true">
				<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 6h2.5L8 3v10L4.5 10H2Z" /><path d="M10.5 5.2a4 4 0 0 1 0 5.6M12.3 3.5a6.5 6.5 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" /></svg>
			</span>
			<span><b>Sound</b><small>{system.sound ? 'UI clicks' : 'Off'}</small></span>
		</button>
	</div>

	<div class="block">
		<label for="cc-tint"><b>Liquid Glass</b></label>
		<div class="slider-row">
			<span>Clear</span>
			<input
				id="cc-tint"
				type="range"
				min="0"
				max="1"
				step="0.01"
				value={system.glassTint}
				style="--v:{system.glassTint * 100}%"
				aria-valuetext="{Math.round(system.glassTint * 100)}% tinted"
				oninput={(e) => system.setTint(Number(e.currentTarget.value))}
			/>
			<span>Tinted</span>
		</div>
	</div>

	<div class="block">
		<p id="cc-wp"><b>Wallpaper</b></p>
		<div class="wps" role="radiogroup" aria-labelledby="cc-wp">
			{#each wallpapers as w (w.id)}
				<button
					class="wp"
					role="radio"
					aria-checked={system.wallpaper === w.id}
					aria-label={w.name}
					onclick={() => system.setWallpaper(w.id)}
				>
					<span class="sw" style="background:{swatch[w.id]}"></span>
					<small>{w.name}</small>
				</button>
			{/each}
		</div>
	</div>
</Glass>

<style>
	:global(.cc) {
		position: fixed !important;
		top: 34px;
		right: 8px;
		z-index: 960;
		width: 320px;
		padding: 12px;
		border-radius: 24px !important;
		display: grid;
		gap: 10px;
		--_tint: max(0.35, var(--glass-tint));
		animation: cc-in 0.22s var(--ease-out);
		transform-origin: top right;
	}
	@keyframes cc-in {
		from {
			opacity: 0;
			transform: scale(0.94) translateY(-6px);
		}
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}
	.tile,
	.block {
		border-radius: 16px;
		background: var(--surface-3);
		border: 0;
	}
	.tile {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px;
		text-align: left;
		transition: transform 0.14s var(--ease-out);
	}
	.tile:active {
		transform: scale(0.97);
	}
	.tile.wide {
		grid-column: span 2;
	}
	.tile b,
	.block b {
		display: block;
		font-size: 13px;
		font-weight: 600;
	}
	.tile small {
		display: block;
		color: var(--text-2);
		font-size: 11px;
	}
	.round {
		width: 30px;
		height: 30px;
		flex: none;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--surface-3);
		transition: background-color 0.2s var(--ease-out), color 0.2s;
	}
	.tile.on .round {
		background: var(--accent);
		color: #fff;
	}
	.block {
		padding: 10px 12px 12px;
	}
	.block p {
		margin: 0;
	}
	.slider-row {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
		font-size: 11px;
		color: var(--text-2);
	}
	input[type='range'] {
		flex: 1;
		appearance: none;
		-webkit-appearance: none;
		height: 22px;
		border-radius: 999px;
		background: linear-gradient(to right, var(--text) var(--v), transparent var(--v)), var(--surface-3);
		background-blend-mode: normal;
		box-shadow: inset 0 0 0 1px var(--hairline);
		margin: 0;
	}
	input[type='range']::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 4px rgb(0 0 0 / 0.35);
	}
	input[type='range']::-moz-range-thumb {
		width: 22px;
		height: 22px;
		border: 0;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 4px rgb(0 0 0 / 0.35);
	}
	input[type='range']:focus-visible {
		box-shadow: var(--focus-ring);
	}
	.wps {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
		margin-top: 8px;
	}
	.wp {
		border: 0;
		background: none;
		padding: 0;
		display: grid;
		gap: 4px;
		justify-items: center;
		color: var(--text-2);
	}
	.sw {
		width: 100%;
		aspect-ratio: 16 / 10;
		border-radius: 10px;
		box-shadow: inset 0 0 0 1px var(--hairline);
		transition: box-shadow 0.15s;
	}
	.wp[aria-checked='true'] .sw {
		box-shadow:
			0 0 0 2px var(--surface-solid),
			0 0 0 4px var(--accent);
	}
	.wp[aria-checked='true'] small {
		color: var(--text);
	}
</style>
