<script lang="ts">
	/**
	 * Menu bar: mark, bold app name, File … Help on the left; Wi-Fi, battery, Control Center, Spotlight and the
	 * clock on the right. While one menu is open, hovering another switches instantly, like the real Mac.
	 */
	import { gsap, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import Glass from '../ui/Glass.svelte';
	import Mark from '../ui/Mark.svelte';
	import { buildMenus } from './menus.ts';
	import MenuList from './MenuList.svelte';
	import { menuClock } from './time.ts';

	let bar = $state<HTMLElement>();
	let open = $state<number | null>(null);
	let switched = $state(false);
	let viaKeyboard = $state(false);
	const menus = $derived(buildMenus());
	const tops: HTMLButtonElement[] = $state([]);

	// Stage in on unlock, out on lock.
	$effect(() => {
		if (!bar) return;
		const on = system.phase === 'desktop';
		if (system.reduced) {
			gsap.to(bar, { opacity: on ? 1 : 0, y: 0, duration: 0.15 });
			return;
		}
		if (on) gsap.fromTo(bar, { y: -24, opacity: 0 }, { y: 0, opacity: 1, ...SPRING.snappy, delay: 0.08 });
		else gsap.to(bar, { y: -24, opacity: 0, duration: 0.3, ease: 'power2.in' });
	});

	function toggle(i: number, kb = false) {
		switched = false;
		viaKeyboard = kb;
		open = open === i ? null : i;
		system.controlCenter = false;
	}
	function hover(i: number) {
		if (open !== null && open !== i) {
			switched = true;
			open = i;
		}
	}
	function close(refocus = false) {
		const i = open;
		open = null;
		if (refocus && i !== null) tops[i]?.focus();
	}
	function nav(dir: -1 | 1) {
		if (open === null) return;
		const n = (open + dir + menus.length) % menus.length;
		switched = true;
		viaKeyboard = true;
		open = n;
		tops[n]?.focus();
	}
	function topKey(e: KeyboardEvent, i: number) {
		if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			viaKeyboard = true;
			switched = false;
			open = i;
		} else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + menus.length) % menus.length;
			tops[n]?.focus();
			if (open !== null) open = n;
		}
	}
	const menuLeft = (i: number) => (tops[i] ? tops[i].getBoundingClientRect().left : 0);
</script>

<svelte:window
	onpointerdown={(e) => {
		if (open !== null && !(e.target as HTMLElement).closest('.menubar, [role="menu"]')) close();
	}}
/>

<Glass as="nav" refract bind:el={bar} class="menubar" aria-label="Menu bar" style="opacity:0">
	<ul class="left" role="menubar" aria-label="Application menus">
		{#each menus as m, i (m.id)}
			<li role="none">
				<button
					bind:this={tops[i]}
					role="menuitem"
					aria-haspopup="menu"
					aria-expanded={open === i}
					class="top"
					class:bold={m.bold}
					class:active={open === i}
					aria-label={m.mark ? m.label : undefined}
					onclick={() => toggle(i)}
					onpointerenter={() => hover(i)}
					onkeydown={(e) => topKey(e, i)}
				>
					{#if m.mark}<Mark size={15} />{:else}{m.label}{/if}
				</button>
			</li>
		{/each}
	</ul>

	<div class="right">
		<span class="status" aria-label="Wi-Fi connected" role="img">
			<svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
				<path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C13.4 1.4 10.8.4 8 .4S2.6 1.4.5 3.4l1.2 1.3C3.4 3.1 5.6 2.2 8 2.2Z" />
				<path d="M8 5.6c1.5 0 2.9.6 4 1.6l1.2-1.3C11.8 4.6 10 3.8 8 3.8s-3.8.8-5.2 2.1L4 7.2c1.1-1 2.5-1.6 4-1.6Z" />
				<path d="M8 9c.6 0 1.2.2 1.6.6L8 11.4 6.4 9.6C6.8 9.2 7.4 9 8 9Z" />
			</svg>
		</span>
		<span class="status" aria-label="Battery 100 percent" role="img">
			<svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true">
				<rect x=".5" y=".5" width="21" height="11" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".45" />
				<rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
				<path d="M23 4v4a2 2 0 0 0 0-4Z" fill="currentColor" fill-opacity=".45" />
			</svg>
		</span>
		<button
			class="icon-btn"
			class:active={system.controlCenter}
			aria-label="Control Center"
			aria-expanded={system.controlCenter}
			onclick={() => {
				open = null;
				system.spotlight = false;
				system.controlCenter = !system.controlCenter;
			}}
		>
			<svg width="15" height="13" viewBox="0 0 15 13" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
				<rect x=".7" y=".7" width="13.6" height="4.6" rx="2.3" />
				<circle cx="11.9" cy="3" r="1.3" fill="currentColor" stroke="none" />
				<rect x=".7" y="7.7" width="13.6" height="4.6" rx="2.3" />
				<circle cx="3.1" cy="10" r="1.3" fill="currentColor" stroke="none" />
			</svg>
		</button>
		<button
			class="icon-btn"
			aria-label="Spotlight"
			onclick={() => {
				open = null;
				system.controlCenter = false;
				system.spotlight = !system.spotlight;
			}}
		>
			<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
				<circle cx="5.8" cy="5.8" r="4.6" />
				<path d="m9.3 9.3 3.8 3.8" stroke-linecap="round" />
			</svg>
		</button>
		<time class="clock" datetime={system.now.toISOString()}>{menuClock(system.now)}</time>
	</div>
</Glass>

{#if open !== null}
	{#key open}
		<MenuList
			items={menus[open].items}
			label={menus[open].label}
			instant={switched}
			autofocus={viaKeyboard}
			onclose={close}
			onnav={nav}
			style="position:fixed; top:31px; left:{Math.max(4, menuLeft(open) - 2)}px; z-index:960"
		/>
	{/key}
{/if}

<style>
	:global(.menubar) {
		--_tint: calc(var(--glass-tint) * 0.6);
		position: fixed !important;
		inset: 0 0 auto 0;
		z-index: 950;
		height: var(--menubar-h);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 10px 0 8px;
		border-width: 0 0 1px 0 !important;
		border-radius: 0 !important;
		box-shadow: inset 0 -0.5px 0 var(--hairline) !important;
		color: var(--text);
		font-size: 13px;
		letter-spacing: -0.08px;
	}
	.left,
	.right {
		display: flex;
		align-items: center;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.right {
		gap: 6px;
	}
	.top,
	.icon-btn {
		height: 22px;
		padding: 0 9px;
		border: 0;
		border-radius: 6px;
		background: none;
		display: grid;
		place-items: center;
		font-weight: 500;
		white-space: nowrap;
		transition: background-color 0.12s var(--ease-out);
	}
	.icon-btn {
		padding: 0 7px;
	}
	.bold {
		font-weight: 700;
	}
	.top.active,
	.icon-btn.active,
	.top:focus-visible,
	.icon-btn:focus-visible {
		background: var(--sel-soft);
		box-shadow: none;
	}
	.status {
		display: grid;
		place-items: center;
		padding: 0 4px;
	}
	.clock {
		padding: 0 6px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	@media (max-width: 900px) {
		.left li:nth-child(n + 6) {
			display: none;
		}
	}
</style>
