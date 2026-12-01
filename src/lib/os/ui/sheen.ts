/** Moves the glass sheen (`--sx`/`--sy`) under the pointer, only while hovering this element. */
export function sheen(node: HTMLElement) {
	let raf = 0;
	const onMove = (e: PointerEvent) => {
		if (raf) return;
		raf = requestAnimationFrame(() => {
			raf = 0;
			const r = node.getBoundingClientRect();
			node.style.setProperty('--sx', `${e.clientX - r.left}px`);
			node.style.setProperty('--sy', `${e.clientY - r.top}px`);
		});
	};
	node.addEventListener('pointermove', onMove);
	return {
		destroy() {
			node.removeEventListener('pointermove', onMove);
			cancelAnimationFrame(raf);
		}
	};
}
