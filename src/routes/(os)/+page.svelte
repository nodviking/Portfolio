<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import Fallback from '#lib/os/Fallback.svelte';
	import Seo from '#lib/components/ui/Seo.svelte';

	// The desktop is client-only: it needs the viewport, storage and pointer. Loading it as its own chunk keeps
	// the prerendered page light; until it mounts the screen is black (the boot screen's colour).
	let OS = $state<Component | null>(null);
	onMount(() => {
		import('#lib/os/OS.svelte').then((m) => (OS = m.default));
	});
</script>

<Seo />

<Fallback />
{#if OS}<OS />{/if}
