<script lang="ts">
	/** Spotlight (⌘K / ⌘Space): apps, folders, projects, clients, documents and FAQ. ↑/↓ + Enter, Esc closes. */
	import { onMount } from 'svelte';
	import { gsap, SPRING } from '../motion/springs.ts';
	import { system } from '../stores/system.svelte.ts';
	import Glass from '../ui/Glass.svelte';
	import AppIcon from '../ui/icons/AppIcon.svelte';
	import { buildIndex, search, type Entry } from './search.ts';

	const index = buildIndex();
	let q = $state('');
	let active = $state(0);
	let input = $state<HTMLInputElement>();
	let panel = $state<HTMLElement>();
	const results = $derived(search(index, q));

	onMount(() => {
		input?.focus();
		if (panel && !system.reduced) gsap.fromTo(panel, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, ...SPRING.snappy });
	});

	function run(e: Entry | undefined) {
		if (!e) return;
		system.spotlight = false;
		e.run();
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') active = Math.min(results.length - 1, active + 1);
		else if (e.key === 'ArrowUp') active = Math.max(0, active - 1);
		else if (e.key === 'Enter') run(results[active]);
		else if (e.key === 'Escape') system.spotlight = false;
		else return;
		e.preventDefault();
	}
</script>

<svelte:window
	onpointerdown={(e) => {
		if (!(e.target as HTMLElement).closest('.spot, [aria-label="Spotlight"]')) system.spotlight = false;
	}}
/>

<div class="spot-pos">
	<Glass bind:el={panel} class="spot" role="dialog" aria-label="Spotlight search">
		<div class="field">
			<svg width="20" height="20" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
				<circle cx="5.8" cy="5.8" r="4.6" /><path d="m9.3 9.3 3.8 3.8" stroke-linecap="round" />
			</svg>
			<input
				bind:this={input}
				bind:value={q}
				oninput={() => (active = 0)}
				onkeydown={key}
				placeholder="Spotlight Search"
				aria-label="Search apps, projects, clients and FAQ"
				role="combobox"
				aria-expanded={results.length > 0}
				aria-controls="spot-results"
				aria-activedescendant={results[active] ? `spot-${results[active].id}` : undefined}
				autocomplete="off"
				spellcheck="false"
			/>
		</div>
		{#if results.length}
			<ul id="spot-results" role="listbox" aria-label="Results">
				{#each results as r, i (r.id)}
					<li
						id="spot-{r.id}"
						role="option"
						aria-selected={i === active}
						class="res"
						class:active={i === active}
						onpointermove={() => (active = i)}
						onclick={() => run(r)}
						onkeydown={() => {}}
					>
						<span class="ri">
							{#if typeof r.icon === 'string'}<AppIcon name={r.icon} size={28} />{:else}<img src={r.icon.img} alt="" width="28" height="28" />{/if}
						</span>
						<span class="rt">{r.title}</span>
						<span class="rs">{i === 0 ? 'Top Hit · ' : ''}{r.group === 'Applications' || r.group === 'Folders' ? r.subtitle : `${r.group} · ${r.subtitle}`}</span>
					</li>
				{/each}
			</ul>
		{:else if q.trim()}
			<p class="none">No results for “{q}”</p>
		{/if}
	</Glass>
</div>

<style>
	.spot-pos {
		position: fixed;
		top: 22vh;
		left: 0;
		right: 0;
		z-index: 980;
		display: flex;
		justify-content: center;
		padding: 0 16px;
		pointer-events: none;
	}
	:global(.spot) {
		pointer-events: auto;
		width: min(640px, 100%);
		border-radius: 26px !important;
		overflow: hidden;
		--_tint: max(0.55, var(--glass-tint));
	}
	.field {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 56px;
		padding: 0 18px;
		color: var(--text-2);
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: none;
		font-family: var(--font-display);
		font-size: 22px;
		letter-spacing: -0.4px;
		color: var(--text);
	}
	input::placeholder {
		color: var(--text-3);
	}
	/* The field is the whole dialog; the caret is focus enough. */
	input:focus-visible {
		box-shadow: none;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 6px 8px 8px;
		border-top: 1px solid var(--hairline);
		max-height: 52vh;
		overflow: auto;
	}
	.res {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 40px;
		padding: 0 10px;
		border-radius: 10px;
	}
	.res.active {
		background: var(--accent);
		color: #fff;
	}
	.res.active .rs {
		color: rgb(255 255 255 / 0.8);
	}
	.ri {
		flex: none;
		display: grid;
	}
	.ri img {
		border-radius: 6px;
		object-fit: cover;
	}
	.rt {
		font-size: 14px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 50%;
	}
	.rs {
		flex: 1;
		min-width: 0;
		font-size: 12px;
		color: var(--text-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.none {
		margin: 0;
		padding: 14px 20px 18px;
		color: var(--text-2);
		border-top: 1px solid var(--hairline);
	}
</style>
