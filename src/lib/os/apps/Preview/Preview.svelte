<script lang="ts">
	/** Preview: the résumé PDF with a download button. Path comes from `resume.pdf` in src/lib/data/desktop.ts. */
	import { resume } from '#lib/data/desktop.ts';
	import { site } from '#lib/data/site.ts';
	import { openApp } from '../../actions.ts';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';
	import { wm } from '../../stores/windows.svelte.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();
	chrome.toolbar = toolbar;
	$effect(() => {
		wm.setTitle(win.id, 'Résumé.pdf');
		chrome.title = 'Résumé.pdf';
		chrome.subtitle = resume.pdf ? 'Page 1' : null;
	});
</script>

{#snippet toolbar()}
	<span class="spacer"></span>
	{#if resume.pdf}
		<a class="tool" href={resume.pdf} target="_blank" rel="noopener" aria-label="Open résumé in a new tab"><Sym name="share" />Open</a>
		<a class="tool" href={resume.pdf} download={resume.downloadName} aria-label="Download résumé"><Sym name="download" />Download</a>
	{:else}
		<button class="tool" disabled aria-label="Download résumé (not available yet)"><Sym name="download" />Download</button>
	{/if}
{/snippet}

<div class="app-body viewer">
	{#if resume.pdf}
		<a class="page" href={resume.pdf} target="_blank" rel="noopener" aria-label="Open the résumé PDF in a new tab">
			<img src={resume.page} alt="Résumé, page 1" width={resume.pageW} height={resume.pageH} />
		</a>
	{:else}
		<div class="sheet">
			<p class="h">Résumé</p>
			<p>The PDF is on its way. Until then, everything it says lives on this desktop: open Experience, Projects or Client Work.</p>
			<div class="row">
				<button class="btn btn--accent" onclick={() => openApp('finder', { path: 'experience' })}>Open Experience</button>
				<a class="btn" href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
			</div>
		</div>
	{/if}
</div>

<style>
	.viewer {
		background: color-mix(in oklab, var(--surface-solid) 80%, #000 20%);
		display: flex;
		justify-content: center;
		padding: 18px;
	}
	.viewer {
		align-items: flex-start;
	}
	.page {
		display: block;
		width: min(100%, 760px);
		cursor: zoom-in;
	}
	.page img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 3px;
		background: #fff;
		box-shadow: 0 10px 40px rgb(0 0 0 / 0.3);
	}
	.sheet {
		width: min(100%, 520px);
		aspect-ratio: 1 / 1.414;
		align-self: flex-start;
		padding: 40px 36px;
		background: #fff;
		color: #1d1d1f;
		border-radius: 4px;
		box-shadow: 0 10px 40px rgb(0 0 0 / 0.3);
		font-size: 14px;
		line-height: 1.6;
	}
	.h {
		margin: 0 0 12px;
		font-family: var(--font-display);
		font-size: 28px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.row {
		display: flex;
		gap: 8px;
		margin-top: 20px;
	}
	.row .btn:not(.btn--accent) {
		background: #f0f0f3;
		color: #1d1d1f;
		text-decoration: none;
	}
</style>
