<script lang="ts">
	/** StoreEnv app: overview, the feature panels from storeenv.ts, and the terminal demo script playing inside. */
	import { onDestroy } from 'svelte';
	import { features, secretCipher, storeenv, terminal, type TermLine } from '#lib/data/storeenv.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import { system } from '../../stores/system.svelte.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();
	let section = $state<'overview' | 'features' | 'demo'>('overview');
	const sections = [
		{ id: 'overview', name: 'Overview', sym: 'home' },
		{ id: 'features', name: 'Features', sym: 'grid' },
		{ id: 'demo', name: 'Terminal demo', sym: 'play' }
	] as const;
	chrome.sidebar = sidebar;
	chrome.sidebarWidth = 190;
	$effect(() => {
		wm.setTitle(win.id, storeenv.title);
		chrome.title = sections.find((s) => s.id === section)!.name;
		chrome.subtitle = storeenv.title;
	});

	// Demo player.
	let shown = $state<(TermLine & { cipher?: boolean })[]>([]);
	let playing = $state(false);
	let cancel = false;
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
	async function play() {
		if (playing) return;
		cancel = false;
		playing = true;
		shown = [];
		for (const l of terminal) {
			if (cancel) break;
			shown.push({ ...l, text: '' });
			const ref = shown[shown.length - 1];
			if (system.reduced) ref.text = l.text;
			else
				for (let i = 1; i <= l.text.length && !cancel; i++) {
					ref.text = l.text.slice(0, i);
					await wait(l.kind === 'cmd' ? 38 : 7);
				}
			if (l.secret && !cancel) {
				await wait(350);
				ref.text = secretCipher;
				ref.cipher = true;
				await wait(1000);
				ref.text = l.text;
				ref.cipher = false;
			}
			await wait(l.kind === 'cmd' ? 300 : 180);
		}
		playing = false;
	}
	$effect(() => {
		if (section === 'demo') play();
		else cancel = true;
	});
	onDestroy(() => (cancel = true));
</script>

{#snippet sidebar()}
	<ul class="sb-list">
		{#each sections as s (s.id)}
			<li><button class="sb-item" aria-current={section === s.id} onclick={() => (section = s.id)}><span class="sb-ic"><Sym name={s.sym} /></span>{s.name}</button></li>
		{/each}
	</ul>
	<p class="sb-head">Links</p>
	<ul class="sb-list">
		{#each storeenv.links as l (l.href)}
			<li><a class="sb-item" href={l.href} target="_blank" rel="noopener noreferrer"><span class="sb-ic"><Sym name="globe" /></span>{l.label}</a></li>
		{/each}
	</ul>
{/snippet}

<div class="app-body se">
	{#if section === 'overview'}
		<section class="ov">
			<AppIcon name="storeenv" size={112} />
			<h3 class="t-display">{storeenv.title}</h3>
			<p class="sub">{storeenv.subtitle}</p>
			<p class="role">{storeenv.role}</p>
			<div class="row">
				<button class="btn btn--accent" onclick={() => (section = 'demo')}>Watch the demo</button>
				{#each storeenv.links as l (l.href)}<a class="btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>{/each}
			</div>
		</section>
	{:else if section === 'features'}
		<ul class="feats">
			{#each features as f, i (f.title)}
				<li class="feat" style="--i:{i}">
					<span class="num">{String(i + 1).padStart(2, '0')}</span>
					<h4>{f.title}</h4>
					<p>{f.body}</p>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="demo">
			<div class="term" role="log" aria-live="polite" aria-label="StoreEnv terminal demo">
				{#each shown as l, i (i)}
					<div class="ln {l.kind}" class:cipher={l.cipher}>{l.text}</div>
				{/each}
				{#if playing}<span class="cur" aria-hidden="true"></span>{/if}
			</div>
			<button class="btn" disabled={playing} onclick={play}><Sym name="reload" size={14} />Replay</button>
		</div>
	{/if}
</div>

<style>
	.se {
		background: var(--surface-solid);
	}
	.ov {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 36px 28px;
	}
	h3 {
		margin: 18px 0 4px;
		font-size: 34px;
		font-weight: 700;
	}
	.sub {
		margin: 0;
		font-size: 17px;
		letter-spacing: -0.43px;
	}
	.role {
		margin: 4px 0 20px;
		color: var(--text-2);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		justify-content: center;
	}
	.btn {
		text-decoration: none;
	}
	.feats {
		list-style: none;
		margin: 0;
		padding: 20px;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 12px;
	}
	.feat {
		padding: 18px;
		border-radius: 18px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
		animation: rise 0.5s var(--ease-spring) both;
		animation-delay: calc(var(--i) * 50ms);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.98);
		}
	}
	.num {
		font-family: var(--font-mono);
		font-size: 11px;
		color: #ff7a33;
	}
	h4 {
		margin: 6px 0 4px;
		font-size: 17px;
		letter-spacing: -0.43px;
	}
	.feat p {
		margin: 0;
		color: var(--text-2);
		line-height: 1.45;
	}
	.demo {
		padding: 20px;
		display: grid;
		gap: 12px;
		justify-items: start;
	}
	.term {
		width: 100%;
		min-height: 220px;
		padding: 16px 18px;
		border-radius: 16px;
		background: #121316;
		color: #e8e8ea;
		font-family: var(--font-mono);
		font-size: 13px;
		line-height: 1.7;
		box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.1);
	}
	.ln {
		white-space: pre-wrap;
		word-break: break-all;
	}
	.ok {
		color: #8ddb8c;
	}
	.dim,
	.cipher {
		color: #8b8d94;
	}
	.cur {
		display: inline-block;
		width: 8px;
		height: 15px;
		background: #8ddb8c;
		vertical-align: middle;
		animation: blink 1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
