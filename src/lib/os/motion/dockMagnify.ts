/**
 * Dock magnification. Cosine falloff across ±2 neighbours, peak scale 1.6, every value driven by gsap.quickTo
 * (0.25 s, power3.out) so the wave follows the pointer without ever snapping.
 * Icons scale from their bottom edge and neighbours slide outward; the glass plate widens to fit.
 * Positions are measured at rest (pointerenter) so magnification never feeds back into itself.
 */
import { gsap } from './springs.ts';

export interface MagnifyOptions {
	peak?: number;
	/** Influence radius in icon slots (2.5 → hovered icon ± 2 neighbours). */
	radius?: number;
	/** Called with each icon's extra height so tooltips can ride on top. */
	onScale?: (scales: number[]) => void;
}

export function dockMagnify(
	row: HTMLElement,
	plate: HTMLElement,
	opts: MagnifyOptions = {}
): { destroy(): void; refresh(): void } {
	const peak = opts.peak ?? 1.6;
	const radius = opts.radius ?? 2.5;
	const q = { duration: 0.25, ease: 'power3.out' };

	let items: HTMLElement[] = [];
	let shift: ((v: number) => void)[] = [];
	let scale: ((v: number) => void)[] = [];
	let centres: number[] = [];
	let sizes: number[] = [];
	let magnifiable: boolean[] = [];
	let slot = 60;
	let restWidth = 0;
	const plateW = gsap.quickTo(plate, 'width', q);
	const plateX = gsap.quickTo(plate, 'x', q);

	function refresh() {
		items = Array.from(row.querySelectorAll<HTMLElement>('[data-dock-item]'));
		shift = items.map((el) => gsap.quickTo(el, 'x', q));
		scale = items.map((el) => {
			const icon = el.querySelector<HTMLElement>('[data-dock-icon]');
			if (!icon) return () => {};
			gsap.set(icon, { transformOrigin: '50% 100%' });
			// quickTo needs real properties, not the `scale` shorthand.
			const sx = gsap.quickTo(icon, 'scaleX', q);
			const sy = gsap.quickTo(icon, 'scaleY', q);
			return (v: number) => {
				sx(v);
				sy(v);
			};
		});
		magnifiable = items.map((el) => !el.hasAttribute('data-dock-sep'));
	}

	function measure() {
		const base = row.getBoundingClientRect().left;
		centres = items.map((el) => {
			const r = el.getBoundingClientRect();
			// Undo any in-flight shift so we read the rest position.
			const x = Number(gsap.getProperty(el, 'x')) || 0;
			return r.left - x - base + r.width / 2;
		});
		sizes = items.map((el) => el.offsetWidth);
		const icon = items.find((_, i) => magnifiable[i]);
		slot = icon ? icon.offsetWidth : 60;
		restWidth = row.offsetWidth;
	}

	function apply(mx: number | null) {
		const scales = items.map((_, i) => {
			if (mx === null || !magnifiable[i]) return 1;
			const d = Math.abs(mx - centres[i]) / slot;
			if (d >= radius) return 1;
			return 1 + (peak - 1) * (0.5 + 0.5 * Math.cos((Math.PI * d) / radius));
		});
		const extra = scales.map((s, i) => sizes[i] * (s - 1));
		const total = extra.reduce((a, b) => a + b, 0);
		let acc = 0;
		items.forEach((_, i) => {
			shift[i](acc + extra[i] / 2 - total / 2);
			scale[i](scales[i]);
			acc += extra[i];
		});
		plateW(restWidth + total);
		plateX(-total / 2);
		opts.onScale?.(scales);
	}

	const onEnter = () => {
		refresh();
		measure();
	};
	const onMove = (e: PointerEvent) => {
		if (e.pointerType !== 'mouse') return;
		if (!centres.length) onEnter();
		apply(e.clientX - row.getBoundingClientRect().left);
	};
	const onLeave = () => apply(null);

	refresh();
	gsap.set(plate, { width: row.offsetWidth, x: 0 });
	row.addEventListener('pointerenter', onEnter);
	row.addEventListener('pointermove', onMove);
	row.addEventListener('pointerleave', onLeave);

	return {
		refresh() {
			refresh();
			gsap.set(plate, { width: row.offsetWidth });
			centres = [];
		},
		destroy() {
			row.removeEventListener('pointerenter', onEnter);
			row.removeEventListener('pointermove', onMove);
			row.removeEventListener('pointerleave', onLeave);
		}
	};
}
