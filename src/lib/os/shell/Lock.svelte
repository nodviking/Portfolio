<script lang="ts">
	/**
	 * Lock screen: blurred wallpaper, big Liquid-Glass clock and date, avatar + name, unlock pill.
	 * Unlock (click / any key): blur clears 40 → 0 px, clock floats up and out, then the shell stages in
	 * (menu bar, Dock, icons: see their own components). Locking plays it in reverse.
	 */
	import { onMount } from 'svelte';
	import { site } from '#lib/data/site.ts';
	import { gsap } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import Mark from '../ui/Mark.svelte';
	import RollDigit from './RollDigit.svelte';
	import { hhmm, longDate } from './time.ts';

	let { ondone }: { ondone: () => void } = $props();
	let root: HTMLElement;
	let top: HTMLElement;
	let bottom: HTMLElement;
	let leaving = false;

	const time = $derived(hhmm(system.now).split(''));
	const date = $derived(longDate(system.now));

	onMount(() => {
		const fromDesktop = system.unlockedOnce;
		if (system.reduced) {
			gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.15 });
		} else if (fromDesktop) {
			gsap.fromTo(root, { '--b': '0px', '--dim': 0 }, { '--b': '40px', '--dim': 1, duration: 0.5, ease: 'power2.out' });
			gsap.from(top, { y: -50, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.1 });
			gsap.from(bottom, { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out', delay: 0.2 });
		} else {
			gsap.from([top, bottom], { opacity: 0, y: (i) => (i ? 16 : -16), duration: 0.8, ease: 'power3.out', delay: 0.15 });
		}
		root.focus({ preventScroll: true });
	});

	function unlock() {
		if (leaving) return;
		leaving = true;
		if (system.reduced) {
			system.unlock();
			gsap.to(root, { opacity: 0, duration: 0.15, onComplete: ondone });
			return;
		}
		const tl = gsap.timeline({ onComplete: ondone });
		tl.to(root, { '--b': '0px', '--dim': 0, duration: 0.5, ease: 'power2.inOut' }, 0)
			.to(top, { y: -90, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0)
			.to(bottom, { y: 24, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
			.call(() => system.unlock(), [], 0.28)
			.set(root, { pointerEvents: 'none' }, 0.3);
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab' || e.key === 'Shift') return;
		e.preventDefault();
		unlock();
	}}
/>

<div
	class="lock"
	bind:this={root}
	role="dialog"
	aria-modal="true"
	aria-label="Lock screen"
	tabindex="-1"
	onclick={unlock}
	onkeydown={(e) => e.key === 'Enter' && unlock()}
>
	<div class="top" bind:this={top}>
		<p class="date t-rounded">{date}</p>
		<p class="clock" aria-label="Time {hhmm(system.now)}">
			{#each time as ch, i (i)}<RollDigit {ch} />{/each}
		</p>
	</div>
	<div class="bottom" bind:this={bottom}>
		<div class="avatar"><Mark size={34} /></div>
		<p class="name">{site.brand}</p>
		<button class="pill glass" onclick={unlock}>
			{system.mobile ? 'Tap to unlock' : 'Click or press any key to unlock'}
		</button>
	</div>
</div>

<style>
	.lock {
		--b: 40px;
		--dim: 1;
		position: fixed;
		inset: 0;
		z-index: 900;
		color: #fff;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 8vh 16px 7vh;
		outline: none;
		backdrop-filter: blur(var(--b)) saturate(140%);
		background: rgb(0 0 0 / calc(var(--dim) * 0.14));
	}
	.top {
		text-align: center;
		margin-top: 2vh;
	}
	.date {
		margin: 0;
		font-size: clamp(18px, 2vw, 24px);
		font-weight: 600;
		letter-spacing: -0.2px;
		color: rgb(255 255 255 / 0.9);
		text-shadow: 0 1px 12px rgb(0 0 0 / 0.2);
	}
	.clock {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(96px, 14vw, 180px);
		line-height: 1;
		letter-spacing: -0.035em;
		font-variant-numeric: tabular-nums;
		display: flex;
		justify-content: center;
		filter: drop-shadow(0 6px 24px rgb(0 0 0 / 0.18));
	}
	/* Liquid Glass fill per glyph (each digit rolls on its own layer): white at 85 % on top, a 1 px inner
	   highlight from the stroke, and plus-lighter blending for a faint pick-up of the wallpaper behind. */
	.clock :global(.d) {
		background: linear-gradient(180deg, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0.62) 72%, rgb(255 255 255 / 0.74));
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		-webkit-text-stroke: 0.5px rgb(255 255 255 / 0.35);
		mix-blend-mode: plus-lighter;
	}
	.bottom {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
	}
	.avatar {
		width: 64px;
		height: 64px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: linear-gradient(145deg, #ff8a3d, #c4162f 60%, #5b2bd6);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.4),
			0 8px 24px rgb(0 0 0 / 0.3);
	}
	.name {
		margin: 0;
		font-size: 17px;
		letter-spacing: -0.43px;
		font-weight: 600;
		text-shadow: 0 1px 8px rgb(0 0 0 / 0.3);
	}
	.pill {
		margin-top: 4px;
		padding: 8px 16px;
		border-radius: 999px;
		color: #fff;
		font-size: 13px;
		font-weight: 500;
		--glass-base: rgb(255 255 255);
		--_tint: 0.2;
		border-color: rgb(255 255 255 / 0.25);
		transition: transform 0.15s var(--ease-out);
	}
	.pill:active {
		transform: scale(0.97);
	}
</style>
