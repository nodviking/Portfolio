<script lang="ts">
	/** Quick Look: large preview over the app, springs out of the thumbnail. ←/→ step, Space or Esc closes. */
	import { onMount } from 'svelte';
	import { gsap, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import Sym from './Sym.svelte';

	let {
		items,
		index = $bindable(0),
		origin = null,
		onclose
	}: { items: { src: string; name: string; meta?: string }[]; index: number; origin?: DOMRect | null; onclose: () => void } = $props();

	let card = $state<HTMLElement>();
	const item = $derived(items[index]);

	onMount(() => {
		card?.focus({ preventScroll: true });
		if (!card || system.reduced) return;
		const r = card.getBoundingClientRect();
		const from = origin
			? { x: origin.left + origin.width / 2 - (r.left + r.width / 2), y: origin.top + origin.height / 2 - (r.top + r.height / 2), scale: Math.max(0.15, origin.width / r.width) }
			: { x: 0, y: 10, scale: 0.92 };
		gsap.fromTo(card, { ...from, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, ...SPRING.window });
	});

	function close() {
		if (!card || system.reduced) return onclose();
		gsap.to(card, { scale: 0.92, opacity: 0, duration: 0.16, ease: 'power2.in', onComplete: onclose });
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'Escape' || e.key === ' ') close();
		else if (e.key === 'ArrowRight') index = (index + 1) % items.length;
		else if (e.key === 'ArrowLeft') index = (index - 1 + items.length) % items.length;
		else return;
		e.preventDefault();
		e.stopPropagation();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ql-back" onclick={close}>
	<div class="ql glass" bind:this={card} role="dialog" aria-label="Quick Look: {item.name}" tabindex="-1" onkeydown={key} onclick={(e) => e.stopPropagation()}>
		<header>
			<button class="tool" aria-label="Close Quick Look" onclick={close}><Sym name="close" /></button>
			<p class="nm">{item.name}{#if item.meta}<span> · {item.meta}</span>{/if}</p>
			<span class="count">{index + 1} / {items.length}</span>
		</header>
		<div class="img">
			<button class="nav l tool" aria-label="Previous" onclick={() => (index = (index - 1 + items.length) % items.length)}><Sym name="back" /></button>
			<img src={item.src} alt={item.name} />
			<button class="nav r tool" aria-label="Next" onclick={() => (index = (index + 1) % items.length)}><Sym name="fwd" /></button>
		</div>
	</div>
</div>

<style>
	.ql-back {
		position: absolute;
		inset: 0;
		z-index: 20;
		display: grid;
		place-items: center;
		padding: 64px 24px 24px;
		background: rgb(0 0 0 / 0.25);
	}
	.ql {
		width: min(100%, 900px);
		max-height: 100%;
		display: flex;
		flex-direction: column;
		border-radius: 22px;
		overflow: hidden;
		outline: none;
		--_tint: max(0.6, var(--glass-tint));
	}
	header {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
	}
	.nm {
		flex: 1;
		margin: 0;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.nm span,
	.count {
		color: var(--text-2);
		font-weight: 400;
	}
	.img {
		position: relative;
		min-height: 0;
		display: grid;
		place-items: center;
		padding: 0 12px 12px;
	}
	img {
		max-width: 100%;
		max-height: calc(100vh - 260px);
		border-radius: 10px;
		object-fit: contain;
	}
	.nav {
		position: absolute;
		top: 50%;
		translate: 0 -50%;
		background: var(--surface-3);
		backdrop-filter: blur(10px);
	}
	.l {
		left: 18px;
	}
	.r {
		right: 18px;
	}
</style>
