<script lang="ts">
	/**
	 * Safari (Projects): a start page of favourites (client case studies + projects) and the case-study pages,
	 * built from clients.ts and the static/work/ screenshots, the same content as /work/[slug].
	 */
	import { tick, untrack } from 'svelte';
	import { clientBySlug, clients } from '#lib/data/clients.ts';
	import { projects } from '#lib/data/projects.ts';
	import { SITE_URL } from '#lib/data/site.ts';
	import { openApp } from '../../actions.ts';
	import { gsap } from '../../motion/springs.ts';
	import { system } from '../../stores/system.svelte.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();
	chrome.hideTitle = true;
	chrome.toolbar = toolbar;

	const first = untrack(() => (props.slug as string) ?? '');
	let history = $state<string[]>([first]);
	let at = $state(0);
	const slug = $derived(history[at]);
	const c = $derived(slug ? clientBySlug(slug) : undefined);
	const i = $derived(c ? clients.indexOf(c) : -1);
	let page = $state<HTMLElement>();
	const host = SITE_URL.replace('https://', '');
	const url = $derived(c ? `${host}/work/${c.slug}` : `${host}/projects`);

	let lastProp = first;
	$effect(() => {
		const s = (props.slug as string) ?? '';
		if (s !== lastProp) {
			lastProp = s;
			nav(s);
		}
	});
	$effect(() => {
		wm.setTitle(win.id, c ? c.name : 'Projects');
	});

	async function nav(s: string, push = true) {
		if (push) {
			if (s === slug) return;
			history = [...history.slice(0, at + 1), s];
			at = history.length - 1;
		}
		lastProp = s;
		await tick();
		page?.scrollTo({ top: 0 });
		if (page && !system.reduced) gsap.fromTo(page, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform' });
	}
	const go = (d: -1 | 1) => {
		at += d;
		nav(history[at], false);
	};
	const shown = (s: string) => !s.startsWith('TODO');
</script>

{#snippet toolbar()}
	<div class="tool-group" role="group" aria-label="Navigation">
		<button class="tool" aria-label="Back" disabled={at === 0} onclick={() => go(-1)}><Sym name="back" /></button>
		<button class="tool" aria-label="Forward" disabled={at >= history.length - 1} onclick={() => go(1)}><Sym name="fwd" /></button>
	</div>
	<span class="spacer"></span>
	<div class="addr" role="textbox" aria-readonly="true" aria-label="Address">
		<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><rect x="1" y="5" width="8" height="6.5" rx="1.4" fill="currentColor" /><path d="M2.8 5V3.6a2.2 2.2 0 0 1 4.4 0V5" fill="none" stroke="currentColor" stroke-width="1.3" /></svg>
		<span>{url}</span>
	</div>
	<span class="spacer"></span>
	<button class="tool" aria-label="Start page" onclick={() => nav('')}><Sym name="grid" /></button>
	{#if c}
		<a class="tool" href={c.url} target="_blank" rel="noopener noreferrer" aria-label="Open {c.name} in a new tab"><Sym name="share" /></a>
	{/if}
{/snippet}

<div class="app-body page" bind:this={page}>
	{#if !c}
		<section class="start">
			<h3 class="t-display">Favourites</h3>
			<ul class="favs">
				{#each clients as cl (cl.slug)}
					<li>
						<button class="fav" onclick={() => nav(cl.slug)}>
							<span class="shot"><img src="/work/{cl.slug}-desktop.webp" alt="" loading="lazy" /></span>
							<span class="fn">{cl.name}</span>
						</button>
					</li>
				{/each}
			</ul>
			<h3 class="t-display">Projects</h3>
			<ul class="favs small">
				{#each projects as p (p.slug)}
					<li>
						<button
							class="fav"
							onclick={() => (p.app ? openApp(p.app) : p.links[0] ? window.open(p.links[0].href, '_blank', 'noopener') : openApp('finder', { path: `projects/${p.slug}` }))}
						>
							<span class="tile">{#if p.app}<AppIcon name={p.app} size={48} />{:else}<b>{p.name.slice(0, 1)}</b>{/if}</span>
							<span class="fn">{p.name}</span>
							{#if shown(p.tagline)}<span class="fs">{p.tagline}</span>{/if}
						</button>
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<article class="case" aria-labelledby="case-{c.slug}">
			<p class="cat">{c.category}</p>
			<h3 id="case-{c.slug}" class="t-display">{c.name}</h3>
			<p class="lede">{c.description}</p>
			<a class="btn btn--accent" href={c.url} target="_blank" rel="noopener noreferrer">Visit live site ↗</a>
			<picture class="hero">
				<source srcset="/work/{c.slug}-desktop.avif" type="image/avif" />
				<img src="/work/{c.slug}-desktop.webp" alt="{c.name} website, desktop homepage" width="1440" height="900" />
			</picture>
			<div class="two">
				<dl class="spec">
					<div><dt>Role</dt><dd>{c.role}</dd></div>
					<div><dt>Stack</dt><dd>{c.stack.join(' · ')}</dd></div>
					<div><dt>Scope</dt><dd>{c.scope.join(' · ')}</dd></div>
					{#if shown(c.year)}<div><dt>Year</dt><dd>{c.year}</dd></div>{/if}
				</dl>
				<picture class="phone">
					<source srcset="/work/{c.slug}-mobile.avif" type="image/avif" />
					<img src="/work/{c.slug}-mobile.webp" alt="{c.name} website on a phone" width="390" height="844" loading="lazy" />
				</picture>
			</div>
			<nav class="pn" aria-label="More case studies">
				{#each [clients[(i - 1 + clients.length) % clients.length], clients[(i + 1) % clients.length]] as o, k (k)}
					<button class="pn-b" onclick={() => nav(o.slug)}>
						<small>{k ? 'Next →' : '← Previous'}</small>
						<b>{o.name}</b>
					</button>
				{/each}
			</nav>
		</article>
	{/if}
</div>

<style>
	.addr {
		flex: 0 1 380px;
		min-width: 120px;
		height: 30px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 0 12px;
		border-radius: 999px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
		color: var(--text-2);
		font-size: 13px;
		white-space: nowrap;
		overflow: hidden;
	}
	.addr span {
		overflow: hidden;
		text-overflow: ellipsis;
		color: var(--text);
	}
	.page {
		background: var(--surface-solid);
	}
	.start,
	.case {
		max-width: 920px;
		margin: 0 auto;
		padding: 24px 28px 48px;
	}
	h3 {
		margin: 8px 0 14px;
		font-size: 22px;
		font-weight: 700;
	}
	.favs {
		list-style: none;
		margin: 0 0 22px;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 16px;
	}
	.favs.small {
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
	}
	.fav {
		width: 100%;
		display: grid;
		gap: 6px;
		border: 0;
		background: none;
		padding: 0;
		text-align: left;
		transition: transform 0.16s var(--ease-out);
	}
	.fav:active {
		transform: scale(0.97);
	}
	.shot {
		aspect-ratio: 16 / 10;
		border-radius: 12px;
		overflow: hidden;
		box-shadow:
			0 0 0 0.5px var(--hairline),
			0 6px 20px rgb(0 0 0 / 0.18);
	}
	.shot img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
		transition: transform 0.4s var(--ease-out);
	}
	.fav:hover .shot img {
		transform: scale(1.03);
	}
	.tile {
		width: 64px;
		height: 64px;
		display: grid;
		place-items: center;
		border-radius: 16px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
	}
	.tile b {
		font-size: 26px;
		font-family: var(--font-display);
		color: var(--text-2);
	}
	.fn {
		font-weight: 600;
	}
	.fs {
		font-size: 12px;
		color: var(--text-2);
		line-height: 1.35;
	}
	.cat {
		margin: 0;
		color: var(--text-2);
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 600;
	}
	.case h3 {
		font-size: clamp(30px, 4vw, 44px);
		margin: 4px 0 10px;
		line-height: 1.05;
	}
	.lede {
		margin: 0 0 16px;
		max-width: 62ch;
		font-size: 16px;
		line-height: 1.5;
		letter-spacing: -0.3px;
		color: var(--text);
		user-select: text;
	}
	.btn {
		text-decoration: none;
	}
	.hero img {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 22px;
		border-radius: 14px;
		box-shadow:
			0 0 0 0.5px var(--hairline),
			0 16px 50px rgb(0 0 0 / 0.25);
	}
	.two {
		display: grid;
		grid-template-columns: 1fr 220px;
		gap: 28px;
		margin-top: 28px;
		align-items: start;
	}
	@container (max-width: 560px) {
		.two {
			grid-template-columns: 1fr;
		}
	}
	.spec {
		margin: 0;
	}
	.spec div {
		display: grid;
		grid-template-columns: 70px 1fr;
		gap: 12px;
		padding: 10px 0;
		border-bottom: 0.5px solid var(--hairline);
	}
	dt {
		color: var(--text-2);
		font-size: 12px;
	}
	dd {
		margin: 0;
		line-height: 1.45;
	}
	.phone img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 22px;
		box-shadow:
			0 0 0 0.5px var(--hairline),
			0 12px 36px rgb(0 0 0 / 0.25);
	}
	.pn {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-top: 32px;
	}
	.pn-b {
		display: grid;
		gap: 2px;
		padding: 14px 16px;
		border: 0;
		border-radius: 14px;
		background: var(--surface-2);
		text-align: left;
		transition: transform 0.14s var(--ease-out);
	}
	.pn-b:last-child {
		text-align: right;
	}
	.pn-b:active {
		transform: scale(0.98);
	}
	.pn-b small {
		color: var(--text-2);
	}
	.pn-b b {
		font-size: 15px;
	}
</style>
