<script lang="ts">
	// macOS 27 desktop. San Francisco comes from the device; Inter is the self-hosted fallback (only downloaded
	// where SF isn't available); JetBrains Mono only loads when Terminal renders on a non-Apple device.
	import '#lib/os/os.css';
	import '@fontsource-variable/inter/wght.css';
	import '@fontsource-variable/jetbrains-mono/wght.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
	<meta name="theme-color" content="#0b0b12" />
	<meta name="color-scheme" content="dark light" />
</svelte:head>

{@render children()}
