<script lang="ts">
	/**
	 * Desktop icons in the top-right grid (88 px cells). Click selects (label gets a pill), drag-select with a
	 * rubber band, drag icons and they spring into the nearest free cell (positions persist). Hovering a folder
	 * while dragging springs it open after 600 ms; dropping on the Dock's Trash fills it (nothing is deleted).
	 * Double-click / Enter opens; right-click shows Open, Get Info, Sort By, Change Wallpaper.
	 */
	import { onMount, tick } from 'svelte';
	import { desktopItems, type DesktopItem } from '#lib/data/desktop.ts';
	import { openApp } from '../actions.ts';
	import type { AppId } from '../apps/registry.ts';
	import { Draggable, gsap, SPRING } from '../motion/springs.ts';
	import { CELL, desktop } from '../stores/desktop.svelte.ts';
	import { system } from '../stores/system.svelte.ts';
	import AppIcon from '../ui/icons/AppIcon.svelte';
	import ContextMenu from './ContextMenu.svelte';
	import type { MenuItem } from './menus.ts';

	let vw = $state(1440);
	let vh = $state(900);
	let layer: HTMLElement;
	const els: Record<string, HTMLElement> = {};
	let band = $state<{ x: number; y: number; w: number; h: number } | null>(null);
	let ctx = $state<{ x: number; y: number; items: MenuItem[] } | null>(null);
	let focusId = $state(desktopItems[0].id);

	function open(item: DesktopItem) {
		openApp(item.opens.app as AppId, item.opens.props, els[item.id]?.querySelector('.ic'));
	}

	// ---------- drag + snap ----------
	function makeDraggable(node: HTMLElement, item: DesktopItem) {
		let springTimer = 0;
		let springTarget: string | null = null;
		const d = Draggable.create(node, {
			type: 'x,y',
			minimumMovement: 4,
			zIndexBoost: false,
			onPress(e: PointerEvent) {
				if (e.button === 2) return this.endDrag(e);
				if (!desktop.selected.includes(item.id)) desktop.select(e.shiftKey || e.metaKey ? [...desktop.selected, item.id] : [item.id]);
				focusId = item.id;
			},
			onDragStart() {
				node.classList.add('dragging');
				gsap.set(node, { zIndex: 5, willChange: 'transform' });
			},
			onDrag(e: PointerEvent) {
				// Spring-loaded folders: hover another folder for 600 ms → it pulses, then opens.
				const under = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el !== node && el.closest('[data-desk-folder]'));
				const target = under?.closest<HTMLElement>('[data-desk-folder]')?.dataset.deskFolder ?? null;
				if (target !== springTarget) {
					clearTimeout(springTimer);
					springTarget = target;
					desktop.hoverTarget = target;
					if (target && target !== item.id) {
						springTimer = window.setTimeout(() => {
							const t = desktopItems.find((x) => x.id === target)!;
							const el = els[target]?.querySelector('.ic');
							if (el) gsap.fromTo(el, { scale: 1 }, { scale: 1.14, duration: 0.12, yoyo: true, repeat: 3, ease: 'power2.out' });
							setTimeout(() => open(t), 420);
						}, 600);
					}
				}
			},
			onRelease(e: PointerEvent) {
				clearTimeout(springTimer);
				springTarget = null;
				desktop.hoverTarget = null;
				if (!this.isDragging && !node.classList.contains('dragging')) return;
				node.classList.remove('dragging');
				const left = node.offsetLeft + this.x;
				const top = node.offsetTop + this.y;
				const trash = document.querySelector('[data-dock-trash]')?.getBoundingClientRect();
				const onTrash = trash && e.clientX >= trash.left && e.clientX <= trash.right && e.clientY >= trash.top - 10 && e.clientY <= trash.bottom;
				if (onTrash) system.trashFull = true;
				const cell = onTrash ? desktop.cells[item.id] : desktop.nearest(left, top, vw, vh, item.id);
				desktop.move(item.id, cell);
				tick().then(() => {
					const dx = left - node.offsetLeft;
					const dy = top - node.offsetTop;
					gsap.fromTo(
						node,
						{ x: dx, y: dy },
						{ x: 0, y: 0, ...(system.reduced ? { duration: 0.15 } : SPRING.bouncy), onComplete: () => gsap.set(node, { zIndex: 'auto', willChange: 'auto' }) }
					);
				});
			}
		})[0];
		return { destroy: () => d.kill() };
	}

	// ---------- rubber band ----------
	function bgDown(e: PointerEvent) {
		if (e.button !== 0 || e.target !== layer) return;
		ctx = null;
		desktop.select([]);
		const sx = e.clientX;
		const sy = e.clientY;
		layer.setPointerCapture(e.pointerId);
		const move = (ev: PointerEvent) => {
			const r = { x: Math.min(sx, ev.clientX), y: Math.min(sy, ev.clientY), w: Math.abs(ev.clientX - sx), h: Math.abs(ev.clientY - sy) };
			band = r;
			const hit = desktopItems.filter((d) => {
				const b = els[d.id]?.getBoundingClientRect();
				return b && b.left < r.x + r.w && b.right > r.x && b.top < r.y + r.h && b.bottom > r.y;
			});
			desktop.select(hit.map((d) => d.id));
		};
		const up = () => {
			band = null;
			layer.removeEventListener('pointermove', move);
			layer.removeEventListener('pointerup', up);
		};
		layer.addEventListener('pointermove', move);
		layer.addEventListener('pointerup', up);
	}

	// ---------- context menu ----------
	function menuFor(item: DesktopItem | null, x: number, y: number) {
		const sortItems: MenuItem[] = [
			{ label: 'Sort By Name', action: () => desktop.sort('name') },
			{ label: 'Sort By Kind', action: () => desktop.sort('kind') }
		];
		const items: MenuItem[] = item
			? [
					{ label: 'Open', action: () => open(item) },
					{ label: 'Get Info', action: () => openApp('info', { id: item.id }, els[item.id]) },
					{ sep: true },
					...sortItems,
					{ sep: true },
					{ label: 'Change Wallpaper', action: () => system.nextWallpaper() }
				]
			: [
					{ label: 'Open', disabled: true },
					{ label: 'Get Info', disabled: true },
					{ sep: true },
					...sortItems,
					{ sep: true },
					{ label: 'Change Wallpaper', action: () => system.nextWallpaper() },
					{ label: 'Control Center…', action: () => (system.controlCenter = true) }
				];
		ctx = { x, y, items };
	}

	// ---------- keyboard ----------
	function iconKey(e: KeyboardEvent, item: DesktopItem) {
		const order = [...desktopItems].sort((a, b) => desktop.cells[a.id].col - desktop.cells[b.id].col || desktop.cells[a.id].row - desktop.cells[b.id].row);
		const i = order.findIndex((d) => d.id === item.id);
		let next: DesktopItem | undefined;
		if (e.key === 'Enter' || (e.key === 'o' && e.metaKey)) {
			e.preventDefault();
			return open(item);
		}
		if (e.key === 'ArrowDown') next = order[i + 1];
		else if (e.key === 'ArrowUp') next = order[i - 1];
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
			const c = desktop.cells[item.id];
			const col = c.col + (e.key === 'ArrowLeft' ? 1 : -1);
			next = order.find((d) => desktop.cells[d.id].col === col && desktop.cells[d.id].row === c.row) ?? order.find((d) => desktop.cells[d.id].col === col);
		} else return;
		e.preventDefault();
		if (next) {
			focusId = next.id;
			desktop.select([next.id]);
			els[next.id]?.focus();
		}
	}

	// Icons fade in with a 30 ms stagger on unlock.
	$effect(() => {
		if (system.phase !== 'desktop') return;
		const nodes = desktopItems.map((d) => els[d.id]).filter(Boolean);
		if (system.reduced) return void gsap.fromTo(nodes, { opacity: 0 }, { opacity: 1, duration: 0.15 });
		gsap.fromTo(nodes, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out', stagger: 0.03, delay: 0.3 });
	});

	onMount(() => {
		vw = innerWidth;
		vh = innerHeight;
	});
</script>

<svelte:window
	onresize={() => {
		vw = innerWidth;
		vh = innerHeight;
	}}
/>

<div
	class="desktop"
	class:focus={system.focus}
	class:on-photo={system.wallpaper === 'portrait'}
	bind:this={layer}
	role="group"
	aria-label="Desktop"
	onpointerdown={bgDown}
	oncontextmenu={(e) => {
		e.preventDefault();
		if (e.target === layer) menuFor(null, e.clientX, e.clientY);
	}}
>
	{#each desktopItems as item (item.id)}
		{@const p = desktop.toPx(desktop.cells[item.id], vw)}
		<button
			bind:this={els[item.id]}
			class="icon"
			class:sel={desktop.selected.includes(item.id)}
			class:target={desktop.hoverTarget === item.id}
			style="left:{p.x}px; top:{p.y}px; opacity:0"
			data-desk-folder={item.icon === 'folder' ? item.id : undefined}
			tabindex={focusId === item.id ? 0 : -1}
			aria-label="{item.name}, {item.kind}"
			aria-pressed={desktop.selected.includes(item.id)}
			use:makeDraggable={item}
			ondblclick={() => open(item)}
			onkeydown={(e) => iconKey(e, item)}
			onfocus={() => !desktop.selected.includes(item.id) && desktop.select([item.id])}
			oncontextmenu={(e) => {
				e.preventDefault();
				e.stopPropagation();
				desktop.select([item.id]);
				menuFor(item, e.clientX, e.clientY);
			}}
		>
			<span class="ic"><AppIcon name={item.icon} size={60} /></span>
			<span class="label">{item.name}</span>
		</button>
	{/each}

	{#if band}
		<div class="band" style="left:{band.x}px; top:{band.y}px; width:{band.w}px; height:{band.h}px"></div>
	{/if}
</div>

{#if ctx}
	<ContextMenu x={ctx.x} y={ctx.y} items={ctx.items} onclose={() => (ctx = null)} />
{/if}

<style>
	.desktop {
		position: fixed;
		inset: var(--menubar-h) 0 0 0;
		z-index: 1;
	}
	.icon {
		position: absolute;
		width: 88px;
		padding: 2px 0;
		border: 0;
		background: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 3px;
		touch-action: none;
		outline: none;
		box-shadow: none !important;
	}
	.desktop.focus .icon {
		visibility: hidden;
	}
	.ic {
		display: grid;
		place-items: center;
		width: 68px;
		height: 64px;
		border-radius: 10px;
		transition: background-color 0.15s var(--ease-out);
	}
	.sel .ic,
	.target .ic {
		background: rgb(0 0 0 / 0.22);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.12);
	}
	.label {
		max-width: 88px;
		padding: 1px 5px;
		border-radius: 5px;
		font-size: 11.5px;
		font-weight: 500;
		line-height: 1.25;
		text-align: center;
		color: var(--icon-label);
		text-shadow: var(--icon-label-shadow);
		overflow-wrap: anywhere;
		transition:
			background-color 0.16s var(--ease-out),
			color 0.16s;
	}
	/* The portrait wallpaper is mid-grey and textured: white labels with a firm shadow read best in both modes. */
	.on-photo .label {
		color: #fff;
		text-shadow:
			0 1px 2px rgb(0 0 0 / 0.9),
			0 0 6px rgb(0 0 0 / 0.45);
	}
	.sel .label {
		background: var(--accent);
		text-shadow: none;
	}
	.icon:focus-visible .label {
		box-shadow: var(--focus-ring);
	}
	:global(.icon.dragging) .label {
		opacity: 0.85;
	}
	.band {
		position: fixed;
		z-index: 2;
		border: 1px solid rgb(255 255 255 / 0.5);
		background: rgb(255 255 255 / 0.14);
		border-radius: 3px;
		pointer-events: none;
	}
</style>
