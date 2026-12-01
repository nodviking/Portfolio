<script lang="ts">
	/** Icurus app: short case study from icurus.ts. Lines that still start with TODO are hidden. */
	import { icurus, icurusFeatures, icurusStory, shown } from '#lib/data/icurus.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();
	$effect(() => {
		wm.setTitle(win.id, 'Icurus');
		chrome.title = icurus.title;
		chrome.subtitle = icurus.status;
	});
	const feats = icurusFeatures.filter((f) => shown(f.title) && shown(f.body));
	const story = icurusStory.filter((s) => shown(s.body));
</script>

<div class="app-body ic">
	<header>
		<AppIcon name="icurus" size={96} />
		<div>
			<h3 class="t-display">{icurus.title}</h3>
			<p class="sub">{icurus.subtitle}</p>
			<p class="meta">
				<span class="pill">{icurus.status}</span>
				{#if shown(icurus.role)}<span>{icurus.role}</span>{/if}
				<span>{icurus.stack.join(' · ')}</span>
			</p>
			{#if icurus.links.length}
				<p class="links">{#each icurus.links as l (l.href)}<a class="btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>{/each}</p>
			{/if}
		</div>
	</header>
	<ul class="feats">
		{#each feats as f, i (f.title)}
			<li style="--i:{i}"><h4>{f.title}</h4><p>{f.body}</p></li>
		{/each}
	</ul>
	{#each story as s (s.heading)}
		<section class="story"><h4>{s.heading}</h4><p>{s.body}</p></section>
	{/each}
</div>

<style>
	.ic {
		padding: 26px 30px 40px;
		background: var(--surface-solid);
	}
	header {
		display: flex;
		gap: 22px;
		align-items: center;
	}
	h3 {
		margin: 0;
		font-size: 32px;
		font-weight: 700;
	}
	.sub {
		margin: 4px 0 8px;
		font-size: 16px;
		letter-spacing: -0.3px;
		max-width: 52ch;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		align-items: center;
		margin: 0;
		color: var(--text-2);
		font-size: 12px;
	}
	.pill {
		padding: 2px 10px;
		border-radius: 999px;
		background: color-mix(in oklab, var(--accent) 18%, transparent);
		color: var(--accent);
		font-weight: 600;
	}
	.links {
		margin: 12px 0 0;
		display: flex;
		gap: 8px;
	}
	.btn {
		text-decoration: none;
	}
	.feats {
		list-style: none;
		margin: 26px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 12px;
	}
	.feats li {
		padding: 16px;
		border-radius: 16px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
		animation: rise 0.5s var(--ease-spring) both;
		animation-delay: calc(var(--i) * 50ms);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	h4 {
		margin: 0 0 4px;
		font-size: 15px;
		letter-spacing: -0.23px;
	}
	.feats p,
	.story p {
		margin: 0;
		color: var(--text-2);
		line-height: 1.5;
	}
	.story {
		margin-top: 22px;
		max-width: 64ch;
	}
</style>
