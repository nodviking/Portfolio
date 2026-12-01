<script lang="ts">
	/** One clock character. When it changes, the new value rolls up into place on a spring. */
	import { springFn } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';

	let { ch }: { ch: string } = $props();
	const ease = springFn(260, 22);

	function rollIn(_: Element) {
		if (system.reduced) return { duration: 150, css: (t: number) => `opacity:${t}` };
		return { duration: 520, easing: ease, css: (t: number, u: number) => `transform: translateY(${u * 70}%); opacity:${Math.min(1, t * 2)}` };
	}
	function rollOut(_: Element) {
		if (system.reduced) return { duration: 150, css: (t: number) => `opacity:${t}` };
		return { duration: 380, css: (t: number, u: number) => `transform: translateY(${-u * 70}%); opacity:${t}` };
	}
</script>

<span class="slot" class:colon={ch === ':'}>
	{#key ch}
		<span class="d" in:rollIn out:rollOut>{ch}</span>
	{/key}
</span>

<style>
	.slot {
		display: inline-grid;
		overflow: hidden;
		padding: 0.04em 0;
		margin: -0.04em 0;
	}
	.d {
		grid-area: 1 / 1;
		display: block;
	}
	.colon {
		position: relative;
		top: -0.06em;
	}
</style>
