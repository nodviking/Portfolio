<script lang="ts">
	/**
	 * Liquid Glass surface. Same material as the `.glass` class, plus the pointer-following sheen.
	 * `refract` adds the SVG displacement (Chromium only; meant for the Dock and menu bar).
	 */
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { sheen } from './sheen.ts';

	let {
		as = 'div',
		refract = false,
		radius,
		class: cls = '',
		children,
		el = $bindable(),
		...rest
	}: HTMLAttributes<HTMLElement> & {
		as?: string;
		refract?: boolean;
		radius?: number;
		class?: string;
		children?: Snippet;
		el?: HTMLElement;
	} = $props();
</script>

<svelte:element
	this={as}
	bind:this={el}
	class="glass squircle {cls}"
	class:refract
	style:border-radius={radius !== undefined ? `${radius}px` : undefined}
	use:sheen
	{...rest}
>
	{@render children?.()}
</svelte:element>
