<script lang="ts">
	/** Photos (Design work): the design archive in albums by kind, plus the Developer / Designer specimen cards. */
	import { tick } from 'svelte';
	import { specimenCards } from '#lib/data/about.ts';
	import { design, type DesignPiece } from '#lib/data/design.ts';
	import { designRoots } from '#lib/data/contact.ts';
	import { site } from '#lib/data/site.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import QuickLook from '../../ui/QuickLook.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();
	const kinds = [...new Set(design.map((d) => d.kind))];
	const plural = (k: string) => (k.endsWith('y') ? k.slice(0, -1) + 'ies' : k + 's');
	let album = $state<'all' | 'specimens' | DesignPiece['kind']>('all');
	let selected = $state<string | null>(null);
	let ql = $state<{ index: number; origin: DOMRect | null } | null>(null);
	let grid = $state<HTMLElement>();

	const pieces = $derived(album === 'all' || album === 'specimens' ? design : design.filter((d) => d.kind === album));
	const title = $derived(album === 'all' ? 'Library' : album === 'specimens' ? 'Specimens' : plural(album));

	$effect(() => {
		wm.setTitle(win.id, 'Photos');
		chrome.title = title;
		chrome.subtitle = album === 'specimens' ? `${specimenCards.length} cards` : `${pieces.length} items`;
	});
	// Opened on a specific piece (Finder → Design → double-click).
	$effect(() => {
		const p = props.piece as string | undefined;
		if (!p) return;
		album = 'all';
		tick().then(() => look(p));
	});

	function look(slug: string) {
		const i = pieces.findIndex((d) => d.slug === slug);
		if (i < 0) return;
		const el = grid?.querySelector(`[data-slug="${slug}"]`);
		ql = { index: i, origin: el?.getBoundingClientRect() ?? null };
	}
	function key(e: KeyboardEvent) {
		if (ql || album === 'specimens') return;
		const i = pieces.findIndex((d) => d.slug === selected);
		const cols = grid ? Math.max(1, Math.round(grid.clientWidth / 150)) : 4;
		let n = i;
		if (e.key === 'ArrowRight') n = i + 1;
		else if (e.key === 'ArrowLeft') n = i - 1;
		else if (e.key === 'ArrowDown') n = i + cols;
		else if (e.key === 'ArrowUp') n = i - cols;
		else if ((e.key === ' ' || e.key === 'Enter') && selected) {
			e.preventDefault();
			return look(selected);
		} else return;
		e.preventDefault();
		const next = pieces[Math.max(0, Math.min(pieces.length - 1, n))];
		selected = next.slug;
		grid?.querySelector<HTMLElement>(`[data-slug="${next.slug}"]`)?.scrollIntoView({ block: 'nearest' });
	}

	chrome.sidebar = sidebar;
	chrome.toolbar = toolbar;
	chrome.sidebarWidth = 200;
</script>

{#snippet sidebar()}
	<p class="sb-head">Photos</p>
	<ul class="sb-list">
		<li><button class="sb-item" aria-current={album === 'all'} onclick={() => (album = 'all')}><span class="sb-ic"><Sym name="photo" /></span>Library</button></li>
	</ul>
	<p class="sb-head">Albums</p>
	<ul class="sb-list">
		{#each kinds as k (k)}
			<li><button class="sb-item" aria-current={album === k} onclick={() => (album = k)}><span class="sb-ic"><Sym name="folder" /></span>{plural(k)}</button></li>
		{/each}
		<li><button class="sb-item" aria-current={album === 'specimens'} onclick={() => (album = 'specimens')}><span class="sb-ic"><Sym name="note" /></span>Specimens</button></li>
	</ul>
{/snippet}

{#snippet toolbar()}
	<span class="spacer"></span>
	<a class="tool" href={site.designPortfolio} target="_blank" rel="noopener noreferrer">{designRoots.cta} ↗</a>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div class="photos" role="region" aria-label="Photos" tabindex="0" onkeydown={key}>
	<div class="app-body">
		{#if album === 'specimens'}
			<div class="specs">
				{#each specimenCards as c (c.title)}
					<article class="spec">
						<p class="tag"><code>{c.tag.before}<b>{c.tag.accent}</b>{c.tag.after}</code></p>
						<p class="glyphs" aria-hidden="true">{#each c.glyphs as g, i (i)}<span class="g-{g.style}">{g.char}</span>{/each}</p>
						<h3>{c.title}</h3>
						<p>{c.body}</p>
					</article>
				{/each}
			</div>
		{:else}
			<p class="intro">{designRoots.body}</p>
			<ul class="grid" bind:this={grid} role="listbox" aria-label={title}>
				{#each pieces as d (d.slug)}
					<li
						role="option"
						aria-selected={selected === d.slug}
						data-slug={d.slug}
						onclick={() => (selected = d.slug)}
						ondblclick={() => look(d.slug)}
						onkeydown={() => {}}
					>
						<img src="/design/{d.slug}.webp" alt={d.alt} width={d.w} height={d.h} loading="lazy" decoding="async" />
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	{#if ql}
		<QuickLook items={pieces.map((d) => ({ src: `/design/${d.slug}.webp`, name: d.alt, meta: d.kind }))} bind:index={ql.index} origin={ql.origin} onclose={() => (ql = null)} />
	{/if}
</div>

<style>
	.photos {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		outline: none;
		position: relative;
	}
	.intro {
		margin: 0;
		padding: 10px 16px 0;
		color: var(--text-2);
		font-size: 12px;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 10px 12px 16px;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 3px;
	}
	.grid li {
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: 4px;
		background: var(--surface-2);
		position: relative;
	}
	.grid img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 0.35s var(--ease-out);
	}
	.grid li:hover img {
		transform: scale(1.03);
	}
	.grid li[aria-selected='true']::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 4px;
		box-shadow: inset 0 0 0 3px var(--accent);
	}
	.specs {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 14px;
		padding: 16px;
	}
	.spec {
		padding: 18px;
		border-radius: 18px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
	}
	.tag {
		margin: 0;
		color: var(--text-2);
		font-size: 12px;
	}
	.tag code {
		font-family: var(--font-mono);
	}
	.tag b {
		color: #ff7a33;
	}
	.glyphs {
		margin: 14px 0;
		font-family: var(--font-display);
		font-size: 64px;
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.03em;
	}
	.g-solid {
		color: #ff7a33;
	}
	.g-outline {
		color: transparent;
		-webkit-text-stroke: 1.5px var(--text);
	}
	.g-light {
		color: var(--text);
	}
	h3 {
		margin: 0 0 6px;
		font-size: 17px;
		letter-spacing: -0.43px;
	}
	.spec p:last-child {
		margin: 0;
		color: var(--text-2);
		line-height: 1.5;
	}
</style>
