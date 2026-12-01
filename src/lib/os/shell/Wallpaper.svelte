<script lang="ts">
	/**
	 * Wallpapers: a portrait photo (static/wallpaper/portrait.webp, the default) and original macOS-27-style
	 * abstract ones drawn as SVG: soft flowing ribbons over a
	 * gradient, a light and a dark version of each. Slow ±8 px pointer parallax (static with reduced motion).
	 */
	import { gsap } from '../motion/springs.ts';
	import { system, type WallpaperId } from '../stores/system.svelte.ts';

	let { parallax = true, blur = 0 }: { parallax?: boolean; blur?: number } = $props();

	type Pal = { bg: [string, string, string]; r: [string, string][]; glow: string; line: string };
	const PAL: Record<Exclude<WallpaperId, 'portrait'>, { dark: Pal; light: Pal }> = {
		'golden-gate': {
			dark: {
				bg: ['#07071a', '#1a0b24', '#2a0f18'],
				r: [
					['#ff6a2a', '#c4162f'],
					['#ffb347', '#ff3d6e'],
					['#6b3cff', '#1d1255']
				],
				glow: '#ff7a33',
				line: '#ffd2a8'
			},
			light: {
				bg: ['#fff2e6', '#fbe3ea', '#e9e2fb'],
				r: [
					['#ff8a4c', '#ff4d5e'],
					['#ffd08a', '#ff86b0'],
					['#a98bff', '#7aa7ff']
				],
				glow: '#ffb27a',
				line: '#ffffff'
			}
		},
		bay: {
			dark: {
				bg: ['#030a1c', '#071a33', '#04121f'],
				r: [
					['#1f6bff', '#00b4ff'],
					['#35e0c8', '#1e7bff'],
					['#6a4cff', '#141f5c']
				],
				glow: '#2fa8ff',
				line: '#bfe9ff'
			},
			light: {
				bg: ['#e8f2ff', '#e6f7f4', '#eef0ff'],
				r: [
					['#5aa9ff', '#7fe0ff'],
					['#7ee8d6', '#69b4ff'],
					['#aaa2ff', '#cde2ff']
				],
				glow: '#8fd0ff',
				line: '#ffffff'
			}
		},
		fog: {
			dark: {
				bg: ['#0f1013', '#17181c', '#1d1e23'],
				r: [
					['#5f6470', '#2c2f36'],
					['#9aa0ab', '#4f5360'],
					['#3e424e', '#1d1f25']
				],
				glow: '#7b808c',
				line: '#d9dce3'
			},
			light: {
				bg: ['#f1f2f5', '#e7e9ed', '#dde1e7'],
				r: [
					['#c7ccd5', '#f7f8fa'],
					['#b2b8c3', '#e3e6eb'],
					['#d6dae1', '#ffffff']
				],
				glow: '#ffffff',
				line: '#ffffff'
			}
		}
	};
	const photo = $derived(system.wallpaper === 'portrait');
	const pal = $derived(PAL[system.wallpaper === 'portrait' ? 'fog' : system.wallpaper][system.appearance]);

	let el: HTMLElement;
	$effect(() => {
		if (!parallax || system.reduced || system.mobile) return;
		const qx = gsap.quickTo(el, 'x', { duration: 1.6, ease: 'power3.out' });
		const qy = gsap.quickTo(el, 'y', { duration: 1.6, ease: 'power3.out' });
		const move = (e: PointerEvent) => {
			qx(((e.clientX / innerWidth) * 2 - 1) * -8);
			qy(((e.clientY / innerHeight) * 2 - 1) * -8);
		};
		addEventListener('pointermove', move, { passive: true });
		return () => removeEventListener('pointermove', move);
	});
</script>

<div class="wp" aria-hidden="true">
	<div class="layer" bind:this={el} style:filter={blur ? `blur(${blur}px)` : undefined}>
		{#if photo}
			<img class="photo" src="/wallpaper/portrait.webp" alt="" width="1672" height="941" decoding="async" fetchpriority="high" />
			<div class="scrim"></div>
		{:else}
		<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
			<defs>
				<linearGradient id="wp-bg" x1="0" y1="0" x2=".4" y2="1">
					<stop offset="0" stop-color={pal.bg[0]} />
					<stop offset=".55" stop-color={pal.bg[1]} />
					<stop offset="1" stop-color={pal.bg[2]} />
				</linearGradient>
				{#each pal.r as [a, b], i (i)}
					<linearGradient id="wp-r{i}" x1="0" y1="0" x2="1" y2=".6">
						<stop offset="0" stop-color={a} />
						<stop offset="1" stop-color={b} />
					</linearGradient>
				{/each}
				<radialGradient id="wp-glow" cx=".72" cy=".62" r=".55">
					<stop offset="0" stop-color={pal.glow} stop-opacity=".55" />
					<stop offset="1" stop-color={pal.glow} stop-opacity="0" />
				</radialGradient>
				<filter id="wp-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="38" /></filter>
				<filter id="wp-mid" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
				<filter id="wp-grain">
					<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
					<feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .05 0" />
				</filter>
			</defs>
			<rect width="1600" height="1000" fill="url(#wp-bg)" />
			<rect width="1600" height="1000" fill="url(#wp-glow)" />
			<!-- Back ribbon: wide and very soft. -->
			<path
				d="M-200 760C150 560 420 820 760 640s620-420 1040-260v420H-200Z"
				fill="url(#wp-r2)"
				opacity=".85"
				filter="url(#wp-soft)"
			/>
			<!-- Main sweep: the bridge-coloured arc. -->
			<path
				d="M-120 640C220 420 520 600 820 470S1340 160 1720 300l-40 170C1330 360 1060 560 820 640S300 760-120 900Z"
				fill="url(#wp-r0)"
				filter="url(#wp-mid)"
			/>
			<path
				d="M-80 720C260 520 560 690 860 560s520-300 820-200l-30 110C1360 390 1090 600 860 680S320 830-80 960Z"
				fill="url(#wp-r1)"
				opacity=".9"
				filter="url(#wp-mid)"
			/>
			<!-- Fine light threads (cables). -->
			<g fill="none" stroke={pal.line} stroke-linecap="round" opacity=".35">
				<path d="M-60 650C260 450 540 625 830 500S1350 205 1700 330" stroke-width="1.2" />
				<path d="M-60 700C270 500 560 665 850 540S1350 250 1700 380" stroke-width=".7" opacity=".7" />
			</g>
			<rect width="1600" height="1000" filter="url(#wp-grain)" opacity=".6" />
		</svg>
		{/if}
	</div>
</div>

<style>
	.wp {
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: #000;
	}
	.layer {
		position: absolute;
		inset: -12px;
		will-change: transform;
		transition: filter 0.5s var(--ease-out);
	}
	.photo {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
		/* Keep the subject in frame on tall/narrow screens. */
		object-position: 50% 45%;
	}
	/* The photo's sky is bright: a soft top-weighted scrim keeps white labels and the lock clock readable. */
	.scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, rgb(0 0 0 / 0.32), rgb(0 0 0 / 0.1) 45%, rgb(0 0 0 / 0.18));
	}
	svg {
		width: 100%;
		height: 100%;
		display: block;
	}
	svg :global(*) {
		transition:
			stop-color 0.6s var(--ease-out),
			fill 0.6s var(--ease-out);
	}
</style>
