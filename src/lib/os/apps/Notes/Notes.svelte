<script lang="ts">
	import { untrack } from 'svelte';
	/** Notes (About): notes built from about.ts (bio + specimen cards) and faq.ts. */
	import { aboutParagraph, specimenCards } from '#lib/data/about.ts';
	import { faq } from '#lib/data/faq.ts';
	import { site } from '#lib/data/site.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();

	type Note = { id: string; group: 'About' | 'FAQ'; title: string; body: string };
	const notes: Note[] = [
		{ id: 'about', group: 'About', title: `About ${site.brand}`, body: aboutParagraph },
		...specimenCards.map<Note>((c) => ({ id: c.title.toLowerCase(), group: 'About', title: c.title, body: c.body })),
		...faq.map<Note>((f, i) => ({ id: `faq-${i}`, group: 'FAQ', title: f.q, body: f.a }))
	];
	let current = $state(untrack(() => (props.note as string) ?? 'about'));
	$effect(() => {
		if (props.note) current = props.note as string;
	});
	const note = $derived(notes.find((n) => n.id === current) ?? notes[0]);
	let q = $state('');
	const list = $derived(notes.filter((n) => !q.trim() || (n.title + n.body).toLowerCase().includes(q.toLowerCase())));

	$effect(() => {
		wm.setTitle(win.id, 'Notes');
		chrome.title = note.group === 'FAQ' ? 'FAQ' : 'About';
		chrome.subtitle = `${list.filter((n) => n.group === note.group).length} notes`;
	});
	chrome.sidebar = sidebar;
	chrome.toolbar = toolbar;
	chrome.sidebarWidth = 230;
	const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

{#snippet sidebar()}
	{#each ['About', 'FAQ'] as g (g)}
		<p class="sb-head">{g}</p>
		<ul class="sb-list">
			{#each list.filter((n) => n.group === g) as n (n.id)}
				<li>
					<button class="sb-item nt" aria-current={current === n.id} onclick={() => (current = n.id)}>
						<b>{n.title}</b>
						<small>{n.body}</small>
					</button>
				</li>
			{/each}
		</ul>
	{/each}
{/snippet}

{#snippet toolbar()}
	<span class="spacer"></span>
	<button class="tool" aria-label="New note" disabled><Sym name="compose" /></button>
	<label class="tool-search">
		<Sym name="search" size={14} />
		<input placeholder="Search" aria-label="Search notes" bind:value={q} />
	</label>
{/snippet}

<article class="app-body note prose">
	<p class="date">{today}</p>
	<h3>{note.title}</h3>
	<p class="body">{note.body}</p>
</article>

<style>
	.nt {
		flex-direction: column;
		align-items: flex-start;
		gap: 1px;
		padding: 7px 10px;
	}
	.nt b {
		font-weight: 600;
		font-size: 13px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
	.nt small {
		color: var(--text-2);
		font-size: 11.5px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
	.note {
		padding: 18px 36px 40px;
		background: var(--surface-solid);
	}
	.date {
		margin: 0 0 14px;
		text-align: center;
		color: var(--text-3);
		font-size: 12px;
	}
	h3 {
		margin: 0 0 10px;
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.body {
		margin: 0;
		font-size: 15px;
		line-height: 1.6;
		letter-spacing: -0.23px;
		max-width: 60ch;
	}
</style>
