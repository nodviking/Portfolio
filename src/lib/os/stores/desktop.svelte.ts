/**
 * Desktop icons: grid positions (persisted) and selection. Cells are 88 px, counted from the top-right corner.
 */
import { desktopItems } from '#lib/data/desktop.ts';

export const CELL = 88;
export const GRID_TOP = 12;
export const GRID_RIGHT = 14;
const STORE = 'nv-os-desktop';

export interface Cell {
	col: number;
	row: number;
}

class DesktopState {
	cells = $state<Record<string, Cell>>({});
	selected = $state<string[]>([]);
	/** Item currently being renamed or dragged over (spring-loaded folder target). */
	hoverTarget = $state<string | null>(null);

	constructor() {
		const defaults = Object.fromEntries(desktopItems.map((d) => [d.id, { col: d.col, row: d.row }]));
		this.cells = defaults;
		if (typeof window === 'undefined') return;
		try {
			const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Record<string, Cell>;
			for (const [id, c] of Object.entries(saved)) if (id in defaults) this.cells[id] = c;
		} catch {
			/* ignore */
		}
	}

	private persist() {
		try {
			localStorage.setItem(STORE, JSON.stringify(this.cells));
		} catch {
			/* storage blocked */
		}
	}

	/** Pixel position (left, top) of a cell for a given viewport width. */
	toPx(c: Cell, vw: number) {
		return { x: vw - GRID_RIGHT - (c.col + 1) * CELL, y: GRID_TOP + c.row * CELL };
	}

	/** Nearest free cell to a pixel position. */
	nearest(x: number, y: number, vw: number, vh: number, self: string): Cell {
		const maxRow = Math.max(0, Math.floor((vh - GRID_TOP - 100) / CELL));
		const maxCol = Math.max(0, Math.floor((vw - GRID_RIGHT) / CELL) - 1);
		const want = {
			col: Math.min(maxCol, Math.max(0, Math.round((vw - GRID_RIGHT - x) / CELL - 1))),
			row: Math.min(maxRow, Math.max(0, Math.round((y - GRID_TOP) / CELL)))
		};
		const taken = (c: Cell) => Object.entries(this.cells).some(([id, o]) => id !== self && o.col === c.col && o.row === c.row);
		if (!taken(want)) return want;
		// Spiral outward to the closest free cell.
		for (let r = 1; r < 20; r++)
			for (let dc = -r; dc <= r; dc++)
				for (let dr = -r; dr <= r; dr++) {
					const c = { col: want.col + dc, row: want.row + dr };
					if (c.col < 0 || c.row < 0 || c.col > maxCol || c.row > maxRow) continue;
					if (!taken(c)) return c;
				}
		return want;
	}

	move(id: string, c: Cell) {
		this.cells[id] = c;
		this.persist();
	}

	/** Sort By: re-flow icons column by column in the given order. */
	sort(by: 'name' | 'kind') {
		const sorted = [...desktopItems].sort((a, b) => (by === 'name' ? a.name.localeCompare(b.name) : a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name)));
		const perCol = Math.max(1, Math.floor((window.innerHeight - GRID_TOP - 100) / CELL) + 1);
		sorted.forEach((d, i) => (this.cells[d.id] = { col: Math.floor(i / perCol), row: i % perCol }));
		this.persist();
	}

	select(ids: string[]) {
		this.selected = ids;
	}
}

export const desktop = new DesktopState();
