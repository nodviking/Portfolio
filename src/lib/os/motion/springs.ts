/**
 * Spring physics for GSAP. A damped harmonic oscillator is sampled into a CustomEase, so every tween that uses
 * `SPRING.window` etc. moves like a real spring (with its natural settle time as the duration).
 * Also registers every GSAP plugin the desktop uses.
 */
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Draggable } from 'gsap/Draggable';
import { Flip } from 'gsap/Flip';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined') gsap.registerPlugin(CustomEase, Draggable, Flip, InertiaPlugin, SplitText);

export interface Spring {
	ease: string;
	duration: number;
}

/** Build a spring ease (mass 1). Returns the ease name and the time it takes to settle within 0.1 %. */
function makeSpring(name: string, stiffness: number, damping: number): Spring {
	const w0 = Math.sqrt(stiffness);
	const zeta = damping / (2 * w0);
	const x = (t: number) => {
		if (zeta < 1) {
			const wd = w0 * Math.sqrt(1 - zeta * zeta);
			return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
		}
		return 1 - Math.exp(-w0 * t) * (1 + w0 * t); // critically damped
	};
	// Settle time: last moment the curve is further than 0.001 from rest.
	let settle = 0.1;
	for (let t = 0; t < 3; t += 0.004) if (Math.abs(1 - x(t)) > 0.001) settle = t;
	const duration = Math.min(Math.max(settle, 0.2), 1.2);
	if (typeof window === 'undefined') return { ease: 'power3.out', duration };

	const n = 60;
	let d = 'M0,0';
	let px = 0;
	let py = 0;
	for (let i = 1; i <= n; i++) {
		const tx = i / n;
		const ty = i === n ? 1 : x(tx * duration);
		// Straight cubic segments (control points on the chord): smooth enough at 60 samples.
		d += ` C${(px + (tx - px) / 3).toFixed(4)},${(py + (ty - py) / 3).toFixed(4)} ${(px + ((tx - px) * 2) / 3).toFixed(4)},${(
			py +
			((ty - py) * 2) / 3
		).toFixed(4)} ${tx.toFixed(4)},${ty.toFixed(4)}`;
		px = tx;
		py = ty;
	}
	CustomEase.create(name, d);
	return { ease: name, duration };
}

/** Plain spring easing function on 0..1 (for Svelte transitions). */
export function springFn(stiffness = 260, damping = 24): (t: number) => number {
	const w0 = Math.sqrt(stiffness);
	const zeta = damping / (2 * w0);
	const wd = w0 * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
	const x = (t: number) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
	let settle = 0.1;
	for (let t = 0; t < 3; t += 0.004) if (Math.abs(1 - x(t)) > 0.001) settle = t;
	return (t) => (t >= 1 ? 1 : x(t * settle));
}

/** Lazily created so CustomEase only runs in the browser. */
let cache: Record<string, Spring> | null = null;
function springs() {
	cache ??= {
		/** Window open / maximize: stiffness 260, damping 24 (a whisker of overshoot). */
		window: makeSpring('spring-window', 260, 24),
		/** Dock pop-in and icon snap: livelier overshoot. */
		bouncy: makeSpring('spring-bouncy', 320, 18),
		/** Small UI (menus, pills, icons settling into the grid). */
		snappy: makeSpring('spring-snappy', 420, 30)
	};
	return cache;
}

export const SPRING = {
	get window() {
		return springs().window;
	},
	get bouncy() {
		return springs().bouncy;
	},
	get snappy() {
		return springs().snappy;
	}
};

/** Reduced motion: every spring becomes a 150 ms opacity fade. Components check this before animating transforms. */
export const reducedMotion = () =>
	typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** will-change only while an animation runs. */
export const willChange = (el: Element | Element[], value = 'transform, opacity') => ({
	onStart: () => gsap.set(el, { willChange: value }),
	onComplete: () => gsap.set(el, { willChange: 'auto' })
});

export { gsap, CustomEase, Draggable, Flip, InertiaPlugin, SplitText };
