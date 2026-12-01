<script lang="ts">
	/** TextEdit: plain-text documents. Read me.txt types itself out the first time it opens. */
	import { onMount } from 'svelte';
	import { readme, shortcutsText } from '#lib/data/desktop.ts';
	import { system } from '../../stores/system.svelte.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();

	const docs: Record<string, { title: string; text: string; type?: boolean }> = {
		readme: { title: 'Read me.txt', text: readme, type: true },
		shortcuts: { title: 'Keyboard Shortcuts.txt', text: shortcutsText }
	};
	const doc = $derived(props.doc ? docs[props.doc as string] : { title: (props.title as string) ?? 'Untitled.txt', text: (props.text as string) ?? '' });
	let shown = $state('');
	let typing = $state(false);

	$effect(() => {
		wm.setTitle(win.id, doc.title);
		chrome.title = doc.title;
		chrome.subtitle = 'Edited';
	});

	onMount(() => {
		if (!doc.type || system.reduced) {
			shown = doc.text;
			return;
		}
		typing = true;
		let i = 0;
		let t = 0;
		const step = () => {
			const ch = doc.text[i];
			i++;
			shown = doc.text.slice(0, i);
			if (i >= doc.text.length) return void (typing = false);
			// Human-ish rhythm: pause on punctuation and line breaks.
			const d = ch === '\n' ? 140 : /[.,!?]/.test(ch) ? 90 : 10 + Math.random() * 22;
			t = window.setTimeout(step, d);
		};
		t = window.setTimeout(step, 350);
		return () => clearTimeout(t);
	});
</script>

<div class="app-body page-wrap">
	<article class="page prose" aria-label={doc.title} aria-busy={typing}>
		{shown}<span class="caret" class:blink={!typing} aria-hidden="true"></span>
	</article>
</div>

<style>
	.page-wrap {
		background: var(--surface-solid);
	}
	.page {
		padding: 22px 28px 40px;
		white-space: pre-wrap;
		font-size: 14px;
		line-height: 1.6;
		letter-spacing: -0.15px;
		color: var(--text);
		font-variant-ligatures: none;
	}
	.caret {
		display: inline-block;
		width: 2px;
		height: 1.1em;
		margin-left: 1px;
		vertical-align: -0.18em;
		background: var(--accent);
	}
	.blink {
		animation: blink 1.1s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
