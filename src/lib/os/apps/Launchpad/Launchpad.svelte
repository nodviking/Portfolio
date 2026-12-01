<script lang="ts">
	/**
	 * Launchpad: full-screen glass grid of every app. The desktop zooms out behind it (see OS.svelte) and the
	 * icons spring in on a stagger. Type to filter; Esc or a click on empty space closes.
	 */
	import { onMount } from 'svelte';
	import { openApp } from '../../actions.ts';
	import { gsap, SPRING } from '../../motion/springs.ts';
	import { system } from '../../stores/system.svelte.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import { launchpadApps } from '../registry.ts';

	let root = $state<HTMLElement>();
	let q = $state('');
	const list = $derived(launchpadApps.filter((a) => a.name.toLowerCase().includes(q.toLowerCase().trim())));

	onMount(() => {
		if (!root) return;
		root.querySelector<HTMLInputElement>('input')?.focus();
		if (system.reduced) return void gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.15 });
		gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
		gsap.fromTo(root.querySelectorAll('.app'), { scale: 0.5, opacity: 0, y: 24 }, { scale: 1, opacity: 1, y: 0, ...SPRING.bouncy, stagger: 0.025, delay: 0.05 });
	});

	function close() {
		if (!root || system.reduced) return void (system.launchpad = false);
		gsap.to(root, { opacity: 0, scale: 1.05, duration: 0.22, ease: 'power2.in', onComplete: () => (system.launchpad = false) });
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="lp" bind:this={root} role="dialog" aria-modal="true" aria-label="Launchpad" tabindex="-1" onclick={(e) => e.target === e.currentTarget && close()}>
	<input class="search glass" placeholder="Search" aria-label="Search apps" bind:value={q} />
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<ul class="grid" onclick={(e) => e.target === e.currentTarget && close()}>
		{#each list as a (a.id)}
			<li class="app">
				<button
					onclick={(e) => {
						const r = e.currentTarget.querySelector('.ico')!.getBoundingClientRect();
						system.launchpad = false;
						openApp(a.id, undefined, r);
					}}
				>
					<span class="ico"><AppIcon name={a.icon} size={84} /></span>
					<span class="name">{a.name}</span>
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.lp {
		position: fixed;
		inset: 0;
		z-index: 990;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 56px 24px 40px;
		background: color-mix(in oklab, var(--glass-base) calc(var(--glass-tint) * 40% + 10%), transparent);
		backdrop-filter: blur(40px) saturate(160%);
		outline: none;
	}
	.search {
		width: 240px;
		height: 32px;
		padding: 0 14px;
		border-radius: 999px;
		color: var(--text);
		font-size: 14px;
		outline: none;
		--_tint: 0.3;
	}
	.search::placeholder {
		color: var(--text-2);
	}
	.grid {
		list-style: none;
		margin: 6vh 0 0;
		padding: 0;
		width: min(1080px, 100%);
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 34px 12px;
		align-content: start;
		flex: 1;
	}
	.app {
		display: grid;
		justify-items: center;
	}
	.app button {
		display: grid;
		justify-items: center;
		gap: 10px;
		border: 0;
		background: none;
		padding: 6px;
		border-radius: 22px;
		transition: transform 0.16s var(--ease-out);
	}
	.app button:active {
		transform: scale(0.94);
	}
	.name {
		font-size: 13px;
		font-weight: 500;
		color: #fff;
		text-shadow: 0 1px 3px rgb(0 0 0 / 0.6);
	}
</style>
