<script lang="ts">
	/** Close / minimize / zoom. Glyphs appear when the group is hovered; grey when the window is unfocused. */
	import { wm } from '../stores/windows.svelte.ts';
	import { click } from '../ui/sound.ts';

	let { id, focused, canMin = true }: { id: string; focused: boolean; canMin?: boolean } = $props();
</script>

<div class="lights" class:dim={!focused} role="group" aria-label="Window controls">
	<button
		class="l close"
		aria-label="Close"
		onclick={(e) => {
			e.stopPropagation();
			click('close');
			wm.requestClose(id);
		}}
	>
		<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" /></svg>
	</button>
	<button
		class="l min"
		aria-label="Minimize"
		disabled={!canMin}
		onclick={(e) => {
			e.stopPropagation();
			wm.requestMinimize(id);
		}}
	>
		<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6h6" /></svg>
	</button>
	<button
		class="l max"
		aria-label="Zoom"
		onclick={(e) => {
			e.stopPropagation();
			wm.requestMaximize(id);
		}}
	>
		<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.6 7.9V3.6h4.3ZM8.4 4.1v4.3H4.1Z" class="fill" /></svg>
	</button>
</div>

<style>
	.lights {
		display: flex;
		gap: 8px;
		padding: 0 2px;
		flex: none;
	}
	.l {
		width: 13px;
		height: 13px;
		border-radius: 50%;
		border: 0;
		padding: 0;
		display: grid;
		place-items: center;
		box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.18);
		transition:
			background-color 0.15s var(--ease-out),
			transform 0.12s var(--ease-out);
	}
	.l:active {
		transform: scale(0.9);
		filter: brightness(0.85);
	}
	.close {
		background: var(--tl-close);
	}
	.min {
		background: var(--tl-min);
	}
	.max {
		background: var(--tl-max);
	}
	.dim .l {
		background: color-mix(in oklab, var(--text-3) 70%, transparent);
	}
	.lights:hover .l {
		background: revert-layer;
	}
	.lights:hover .close {
		background: var(--tl-close);
	}
	.lights:hover .min {
		background: var(--tl-min);
	}
	.lights:hover .max {
		background: var(--tl-max);
	}
	svg {
		width: 9px;
		height: 9px;
		stroke: rgb(0 0 0 / 0.6);
		stroke-width: 1.3;
		stroke-linecap: round;
		opacity: 0;
		transition: opacity 0.12s;
	}
	.fill {
		fill: rgb(0 0 0 / 0.6);
		stroke: none;
	}
	.lights:hover svg,
	.l:focus-visible svg {
		opacity: 1;
	}
	.l:disabled {
		opacity: 0.5;
	}
</style>
