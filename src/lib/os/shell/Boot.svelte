<script lang="ts">
	/**
	 * Boot screen (first visit of a session only): the mark and a thin progress bar that fills in ~1.6 s with an
	 * uneven, eased rhythm, then cross-fades to the lock screen. The old preloader lines become screen-reader status.
	 */
	import { onMount } from 'svelte';
	import { bootLines } from '#lib/data/preloader.ts';
	import { gsap } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import Mark from '../ui/Mark.svelte';

	let { ondone }: { ondone: () => void } = $props();
	let root: HTMLElement;
	let fill: HTMLElement;
	let mark: HTMLElement;
	let status = $state('Starting up');
	const lines = bootLines.map((l) => l.text).filter(Boolean);

	onMount(() => {
		const steps: [number, number, number][] = [
			// [target, duration, pause after]
			[0.16, 0.22, 0.1],
			[0.42, 0.34, 0.05],
			[0.55, 0.16, 0.14],
			[0.83, 0.3, 0.04],
			[1, 0.18, 0.08]
		];
		const tl = gsap.timeline();
		tl.fromTo(mark, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, 0);
		let at = 0.15;
		steps.forEach(([to, d, p], i) => {
			tl.to(fill, { scaleX: to, duration: d, ease: i % 2 ? 'power2.inOut' : 'power3.out' }, at);
			tl.call(() => (status = lines[Math.min(lines.length - 1, Math.round((i / steps.length) * lines.length))]), [], at);
			at += d + p;
		});
		tl.call(() => {
			status = 'Ready';
			system.booted();
		});
		tl.to(root, { opacity: 0, duration: 0.6, ease: 'power2.inOut', onComplete: ondone });
		return () => tl.kill();
	});
</script>

<div class="boot" bind:this={root}>
	<div bind:this={mark} class="mark"><Mark size={78} /></div>
	<div class="bar" aria-hidden="true"><div class="fill" bind:this={fill}></div></div>
	<p class="sr-only" role="status" aria-live="polite">{status}</p>
</div>

<style>
	.boot {
		position: fixed;
		inset: 0;
		z-index: 1000;
		background: #000;
		color: #fff;
		display: grid;
		place-items: center;
		align-content: center;
		gap: 64px;
	}
	.mark {
		opacity: 0;
	}
	.bar {
		width: 200px;
		height: 5px;
		border-radius: 4px;
		background: rgb(255 255 255 / 0.22);
		overflow: hidden;
	}
	.fill {
		height: 100%;
		background: #fff;
		border-radius: 4px;
		transform: scaleX(0);
		transform-origin: 0 50%;
	}
</style>
