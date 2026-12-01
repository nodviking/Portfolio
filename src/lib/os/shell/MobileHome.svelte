<script lang="ts">
	/**
	 * Phones (< 768 px): an iOS-style home screen with the same apps and desktop items as icons, a 4-app Dock,
	 * and apps that open full-screen with a zoom from their icon. No window dragging here.
	 */
	import { desktopItems } from '#lib/data/desktop.ts';
	import { openApp } from '../actions.ts';
	import { apps, launchpadApps, type AppId } from '../apps/registry.ts';
	import { gsap, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import { wm } from '../stores/windows.svelte.ts';
	import AppIcon from '../ui/icons/AppIcon.svelte';
	import MobileWindow from '../window/MobileWindow.svelte';
	import { hhmm } from './time.ts';
	import Wallpaper from './Wallpaper.svelte';
	import type { IconName } from '../ui/icons/names.ts';

	const dockIds: AppId[] = ['safari', 'messages', 'notes', 'photos'];
	type Tile = { key: string; name: string; icon: IconName; run: (el: Element) => void };
	const tiles: Tile[] = [
		...launchpadApps
			.filter((a) => !dockIds.includes(a.id))
			.map((a) => ({ key: a.id, name: a.name, icon: a.icon, run: (el: Element) => openApp(a.id, undefined, el) })),
		...desktopItems.map((d) => ({
			key: d.id,
			name: d.name.replace(/\.(txt|pdf|vcf)$/, ''),
			icon: d.icon as IconName,
			run: (el: Element) => openApp(d.opens.app as AppId, d.opens.props, el)
		}))
	];
	const dock: Tile[] = dockIds.map((id) => ({ key: id, name: apps[id].name, icon: apps[id].icon, run: (el: Element) => openApp(id, undefined, el) }));

	let grid = $state<HTMLElement>();
	$effect(() => {
		if (system.phase !== 'desktop' || !grid) return;
		if (system.reduced) return void gsap.fromTo(grid.querySelectorAll('.tile'), { opacity: 0 }, { opacity: 1, duration: 0.15 });
		gsap.fromTo(grid.querySelectorAll('.tile'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, ...SPRING.bouncy, stagger: 0.02, delay: 0.25 });
	});
	const open = $derived(wm.list.filter((w) => w.state !== 'min'));
</script>

<div class="home" inert={system.phase !== 'desktop' || open.length > 0} bind:this={grid}>
	<Wallpaper parallax={false} />
	<div class="status" aria-hidden="true">
		<span>{hhmm(system.now)}</span>
		<span class="si">
			<svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.4 1.4 10.8.4 8 .4S2.6 1.4.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2Z" /><path d="M8 5.6c1.5 0 2.9.6 4 1.6l1.2-1.3C11.8 4.6 10 3.8 8 3.8s-3.8.8-5.2 2.1L4 7.2c1.1-1 2.5-1.6 4-1.6Z" /><path d="M8 9c.6 0 1.2.2 1.6.6L8 11.4 6.4 9.6C6.8 9.2 7.4 9 8 9Z" /></svg>
			<svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".5" /><rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" /></svg>
		</span>
	</div>
	<ul class="grid" aria-label="Apps">
		{#each tiles as t (t.key)}
			<li class="tile">
				<button onclick={(e) => t.run(e.currentTarget.querySelector('.ic')!)}>
					<span class="ic"><AppIcon name={t.icon} size={60} /></span>
					<span class="nm">{t.name}</span>
				</button>
			</li>
		{/each}
	</ul>
	<nav class="mdock glass" aria-label="Dock">
		{#each dock as t (t.key)}
			<button aria-label={t.name} onclick={(e) => t.run(e.currentTarget)}><AppIcon name={t.icon} size={58} /></button>
		{/each}
	</nav>
</div>

{#each wm.list as win (win.id)}
	<MobileWindow {win} />
{/each}

<style>
	.home {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		padding: 0 18px calc(16px + env(safe-area-inset-bottom));
		color: #fff;
	}
	.status {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 44px;
		padding: env(safe-area-inset-top) 14px 0;
		font-weight: 600;
		font-size: 16px;
		letter-spacing: -0.3px;
	}
	.si {
		display: flex;
		gap: 6px;
		align-items: center;
	}
	.grid {
		position: relative;
		list-style: none;
		margin: 20px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 22px 8px;
		align-content: start;
		flex: 1;
	}
	.tile button {
		width: 100%;
		display: grid;
		justify-items: center;
		gap: 6px;
		border: 0;
		background: none;
		padding: 0;
		transition: transform 0.15s var(--ease-out);
	}
	.tile button:active {
		transform: scale(0.92);
	}
	.nm {
		font-size: 12px;
		font-weight: 500;
		text-shadow: 0 1px 3px rgb(0 0 0 / 0.55);
		white-space: nowrap;
		max-width: 76px;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.mdock {
		position: relative;
		display: flex;
		justify-content: space-around;
		padding: 12px 10px;
		border-radius: 32px;
		--_tint: calc(var(--glass-tint) * 0.7);
	}
	.mdock button {
		border: 0;
		background: none;
		padding: 0;
		transition: transform 0.15s var(--ease-out);
	}
	.mdock button:active {
		transform: scale(0.92);
	}
</style>
