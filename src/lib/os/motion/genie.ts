/**
 * Genie minimize, approximated with transform + clip-path (no WebGL):
 *  1. the bottom edge pinches toward the Dock slot while the window leans (skew) toward it,
 *  2. the whole thing then pours down into the slot: translateY, scaleY → ~0 from the slot's x, top edge pinches too.
 * Restore plays the same timeline in reverse.
 */
import { gsap } from './springs.ts';

const FULL = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

export function genie(el: HTMLElement, target: DOMRect, reverse = false): Promise<void> {
	const r = el.getBoundingClientRect();
	if (!r.width || !r.height) return Promise.resolve();
	const tx = target.left + target.width / 2;
	// Slot centre and half-width as % of the window box (may fall outside 0..100, that's fine for clip-path).
	const px = ((tx - r.left) / r.width) * 100;
	const hw = Math.max((target.width / r.width) * 50, 2);
	const dy = target.top + target.height / 2 - r.bottom;
	const lean = Math.max(-18, Math.min(18, ((tx - (r.left + r.width / 2)) / r.width) * 22));

	const pinchBottom = `polygon(0% 0%, 100% 0%, ${px + hw}% 100%, ${px - hw}% 100%)`;
	const pinchAll = `polygon(${px - hw * 1.6}% 0%, ${px + hw * 1.6}% 0%, ${px + hw}% 100%, ${px - hw}% 100%)`;

	return new Promise((resolve) => {
		const tl = gsap.timeline({
			paused: true,
			defaults: { overwrite: 'auto' },
			onStart: () => gsap.set(el, { willChange: 'transform, clip-path, opacity' }),
			onComplete: () => {
				if (!reverse) resolve();
			},
			onReverseComplete: () => {
				gsap.set(el, { clearProps: 'clipPath,transform,opacity,willChange,transformOrigin' });
				resolve();
			}
		});
		tl.set(el, { transformOrigin: `${px}% 100%`, clipPath: FULL })
			.to(el, { clipPath: pinchBottom, skewX: -lean * 0.6, duration: 0.2, ease: 'power2.in' }, 0)
			.to(el, { clipPath: pinchAll, duration: 0.25, ease: 'power2.inOut' }, 0.17)
			.to(el, { y: dy + r.height * 0.02, scaleY: 0.04, skewX: 0, duration: 0.27, ease: 'power3.in' }, 0.18)
			.to(el, { opacity: 0, duration: 0.08, ease: 'power1.in' }, 0.37);

		if (reverse) {
			tl.progress(1).reverse();
		} else {
			tl.play();
		}
	});
}
