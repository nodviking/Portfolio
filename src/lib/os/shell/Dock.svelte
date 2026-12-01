<script lang="ts">
	/**
	 * Dock: Finder · Launchpad · Safari · Messages · Notes · Photos · Terminal │ StoreEnv · Icurus │ Résumé · Trash,
	 * plus running apps that aren't pinned and minimized windows (the genie lands in those slots).
	 * Magnification: motion/dockMagnify.ts. Launch: two-hop bounce with squash on landing.
	 */
	import { tick } from 'svelte';
	import { openApp, openLaunchpad, openPath } from '../actions.ts';
	import { apps, type AppId } from '../apps/registry.ts';
	import { dockMagnify } from '../motion/dockMagnify.ts';
	import { gsap, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import { wm } from '../stores/windows.svelte.ts';
	import Glass from '../ui/Glass.svelte';
	import AppIcon from '../ui/icons/AppIcon.svelte';
	import type { IconName } from '../ui/icons/names.ts';

	type Item =
		| { kind: 'app'; key: string; app: AppId; icon: IconName; label: string }
		| { kind: 'launchpad' | 'resume' | 'trash'; key: string; icon: IconName; label: string; app?: AppId }
		| { kind: 'win'; key: string; winId: string; icon: IconName; label: string }
		| { kind: 'sep'; key: string };

	const pinned: AppId[] = ['finder', 'safari', 'messages', 'notes', 'photos', 'terminal'];
	const labels: Partial<Record<AppId, string>> = { safari: 'Safari — Projects', messages: 'Messages — Contact', notes: 'Notes — About', photos: 'Photos — Design work' };
	const appItem = (app: AppId): Item => ({ kind: 'app', key: app, app, icon: apps[app].icon, label: labels[app] ?? apps[app].name });

	const running = $derived(new Set(wm.list.filter((w) => w.state !== 'closing').map((w) => w.app)));
	const extra = $derived(
		[...running].filter((a) => !pinned.includes(a) && a !== 'storeenv' && a !== 'icurus' && a !== 'about' && a !== 'info' && a !== 'preview')
	);
	const minimized = $derived(wm.list.filter((w) => w.state === 'min'));

	const items = $derived<Item[]>([
		appItem('finder'),
		{ kind: 'launchpad', key: 'launchpad', icon: 'launchpad', label: 'Launchpad' },
		...pinned.slice(1).map(appItem),
		...extra.map(appItem),
		{ kind: 'sep', key: 'sep1' },
		appItem('storeenv'),
		appItem('icurus'),
		{ kind: 'sep', key: 'sep2' },
		...minimized.map<Item>((w) => ({ kind: 'win', key: `win-${w.id}`, winId: w.id, icon: apps[w.app].icon, label: w.title })),
		{ kind: 'resume', key: 'resume', icon: 'resume', label: 'Résumé', app: 'preview' },
		{ kind: 'trash', key: 'trash', icon: system.trashFull ? 'trash-full' : 'trash', label: 'Trash' }
	]);

	let dock = $state<HTMLElement>();
	let row = $state<HTMLElement>();
	let plate = $state<HTMLElement>();
	let hovered = $state<number | null>(null);
	let scales = $state.raw<number[]>([]);
	const SIZE = 54;

	// Magnification (off with reduced motion, like turning it off in System Settings).
	let mag: ReturnType<typeof dockMagnify> | null = null;
	$effect(() => {
		if (!row || !plate || system.reduced) return;
		mag = dockMagnify(row, plate, { onScale: (s) => (scales = s) });
		return () => mag?.destroy();
	});
	$effect(() => {
		void items.length;
		tick().then(() => mag?.refresh());
	});

	// Stage in on unlock (springs up from +80 with overshoot), out on lock.
	$effect(() => {
		if (!dock) return;
		const on = system.phase === 'desktop';
		if (system.reduced) return void gsap.to(dock, { opacity: on ? 1 : 0, y: 0, duration: 0.15 });
		if (on) gsap.fromTo(dock, { y: 80, opacity: 0 }, { y: 0, opacity: 1, ...SPRING.bouncy, delay: 0.16 });
		else gsap.to(dock, { y: 80, opacity: 0, duration: 0.3, ease: 'power2.in' });
	});

	// Launch bounce: two hops, squash on each landing.
	$effect(() => {
		const onLaunch = (e: Event) => {
			const app = (e as CustomEvent<AppId>).detail;
			if (system.reduced || wm.list.some((w) => w.app === app)) return;
			tick().then(() => {
				const g = row?.querySelector<HTMLElement>(`[data-dock-app="${app}"] [data-glyph]`);
				if (!g) return;
				const tl = gsap.timeline({ defaults: { transformOrigin: '50% 100%' } });
				for (const h of [24, 14]) {
					tl.to(g, { y: -h, scaleX: 0.97, scaleY: 1.04, duration: 0.26, ease: 'power2.out' })
						.to(g, { y: 0, scaleX: 1, scaleY: 1, duration: 0.22, ease: 'power2.in' })
						.to(g, { scaleX: 1.1, scaleY: 0.86, duration: 0.06, ease: 'power1.out' })
						.to(g, { scaleX: 1, scaleY: 1, duration: 0.16, ease: 'back.out(3)' });
				}
			});
		};
		addEventListener('os:launch', onLaunch);
		return () => removeEventListener('os:launch', onLaunch);
	});

	function activate(item: Item, el: HTMLElement) {
		if (item.kind === 'app') {
			const wins = wm.list.filter((w) => w.app === item.app && w.state !== 'closing');
			const min = wins.find((w) => w.state === 'min');
			if (wins.length && wins.every((w) => w.state === 'min') && min) wm.requestRestore(min.id);
			else if (wins.length) wm.focus(wins.sort((a, b) => b.z - a.z)[0].id);
			else openApp(item.app, undefined, el);
		} else if (item.kind === 'launchpad') openLaunchpad();
		else if (item.kind === 'resume') openApp('preview', undefined, el);
		else if (item.kind === 'trash') openPath('trash', el);
		else if (item.kind === 'win') wm.requestRestore(item.winId);
	}

	function rovingKey(e: KeyboardEvent) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
		const btns = Array.from(row!.querySelectorAll<HTMLButtonElement>('button'));
		const i = btns.indexOf(document.activeElement as HTMLButtonElement);
		const n = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
		btns[n]?.focus();
		e.preventDefault();
	}
	const isOpen = (item: Item) => (item.kind === 'app' || item.kind === 'resume') && running.has(item.app!);
	const tipY = (i: number) => -SIZE * ((scales[i] ?? 1) - 1);
</script>

<div class="dock-wrap" bind:this={dock} style="opacity:0">
	<Glass refract bind:el={plate} class="plate" aria-hidden="true" />
	<div class="row" role="toolbar" aria-label="Dock" tabindex="-1" bind:this={row} onkeydown={rovingKey}>
		{#each items as item, i (item.key)}
			{#if item.kind === 'sep'}
				<div class="sep" data-dock-item data-dock-sep aria-hidden="true"><span></span></div>
			{:else}
				<div
					class="item"
					data-dock-item
					data-dock-app={item.kind === 'app' ? item.app : item.kind === 'resume' ? 'preview' : undefined}
					data-dock-win={item.kind === 'win' ? item.winId : undefined}
					data-dock-trash={item.kind === 'trash' ? '' : undefined}
				>
					<span class="tip glass" class:show={hovered === i} style:transform="translate(-50%, {tipY(i)}px)" aria-hidden="true">{item.label}</span>
					<button
						data-dock-icon
						class="icon"
						tabindex={i === 0 ? 0 : -1}
						aria-label="{item.label}{isOpen(item) ? ', open' : ''}"
						onclick={(e) => activate(item, e.currentTarget)}
						onpointerenter={() => (hovered = i)}
						onpointerleave={() => (hovered = null)}
						onfocus={() => (hovered = i)}
						onblur={() => (hovered = null)}
					>
						<span data-glyph class="glyph" class:mini={item.kind === 'win'}><AppIcon name={item.icon} size={SIZE} /></span>
					</button>
					<span class="dot" class:on={isOpen(item)} aria-hidden="true"></span>
				</div>
			{/if}
		{/each}
	</div>
</div>

<style>
	.dock-wrap {
		position: fixed;
		left: 50%;
		bottom: 8px;
		z-index: 800;
		translate: -50% 0;
	}
	:global(.plate) {
		position: absolute !important;
		left: 0;
		bottom: 0;
		height: 70px;
		border-radius: var(--r-dock) !important;
		--_tint: calc(var(--glass-tint) * 0.85);
	}
	.row {
		position: relative;
		display: flex;
		align-items: flex-end;
		gap: 4px;
		height: 70px;
		padding: 0 8px 8px;
		outline: none;
	}
	.item {
		position: relative;
		width: 54px;
		height: 54px;
		flex: none;
	}
	.icon {
		display: block;
		width: 54px;
		height: 54px;
		padding: 0;
		border: 0;
		background: none;
		border-radius: 14px;
		transform-origin: 50% 100%;
	}
	.icon:active .glyph {
		filter: brightness(0.75);
	}
	.glyph {
		display: block;
		transition: filter 0.15s;
	}
	.glyph.mini {
		transform: scale(0.82);
	}
	.dot {
		position: absolute;
		left: 50%;
		bottom: -6px;
		width: 4px;
		height: 4px;
		margin-left: -2px;
		border-radius: 50%;
		background: var(--text);
		opacity: 0;
		transform: scale(0.4);
		transition:
			opacity 0.25s var(--ease-out),
			transform 0.35s var(--ease-spring);
	}
	.dot.on {
		opacity: 0.75;
		transform: scale(1);
	}
	.sep {
		width: 13px;
		height: 54px;
		display: grid;
		place-items: center;
		flex: none;
	}
	.sep span {
		width: 1px;
		height: 44px;
		background: var(--hairline);
	}
	.tip {
		position: absolute;
		left: 50%;
		bottom: calc(100% + 14px);
		padding: 4px 11px;
		border-radius: 999px;
		white-space: nowrap;
		font-size: 13px;
		font-weight: 500;
		color: var(--text);
		pointer-events: none;
		opacity: 0;
		--_tint: max(0.6, var(--glass-tint));
		transition:
			opacity 0.15s var(--ease-out),
			transform 0.25s cubic-bezier(0.215, 0.61, 0.355, 1);
	}
	.tip.show {
		opacity: 1;
	}
</style>
