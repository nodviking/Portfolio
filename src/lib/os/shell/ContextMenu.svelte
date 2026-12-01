<script lang="ts">
	/** Right-click menu at the pointer, kept inside the viewport. */
	import type { MenuItem } from './menus.ts';
	import MenuList from './MenuList.svelte';

	let { x, y, items, onclose }: { x: number; y: number; items: MenuItem[]; onclose: () => void } = $props();
	let w = $state(230);
	let h = $state(200);
	const left = $derived(Math.min(x, innerWidth - w - 6));
	const top = $derived(Math.min(y, innerHeight - h - 6));
</script>

<svelte:window
	onpointerdown={(e) => {
		if (!(e.target as HTMLElement).closest('.ctx')) onclose();
	}}
	onblur={onclose}
	onresize={onclose}
/>

<div class="ctx" style="left:{left}px; top:{top}px" bind:clientWidth={w} bind:clientHeight={h}>
	<MenuList {items} label="Context menu" autofocus onclose={() => onclose()} />
</div>

<style>
	.ctx {
		position: fixed;
		z-index: 970;
	}
</style>
