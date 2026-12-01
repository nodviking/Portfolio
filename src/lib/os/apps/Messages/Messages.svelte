<script lang="ts">
	/**
	 * Messages (Contact): a chat with nodviking. Sends through Formspree when `messages.formspree` is set in
	 * contact.ts; otherwise it opens the visitor's mail app with the message filled in.
	 */
	import { tick } from 'svelte';
	import { messages as M } from '#lib/data/contact.ts';
	import { site } from '#lib/data/site.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import Mark from '../../ui/Mark.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { click } from '../../ui/sound.ts';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();
	type Msg = { from: 'them' | 'me' | 'note'; text: string };
	let thread = $state<Msg[]>(M.greeting.map((text) => ({ from: 'them', text })));
	let draft = $state('');
	let email = $state('');
	let sending = $state(false);
	let list = $state<HTMLElement>();

	chrome.sidebar = sidebar;
	chrome.sidebarWidth = 220;
	$effect(() => {
		wm.setTitle(win.id, 'Messages');
		chrome.title = site.brand;
		chrome.subtitle = 'iMessage · usually replies within a day';
	});

	async function send(e: SubmitEvent) {
		e.preventDefault();
		const text = draft.trim();
		if (!text || sending) return;
		click();
		thread.push({ from: 'me', text });
		draft = '';
		await scroll();
		if (M.formspree) {
			sending = true;
			try {
				const r = await fetch(M.formspree, {
					method: 'POST',
					headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
					body: JSON.stringify({ message: text, email: email || undefined })
				});
				thread.push({ from: 'note', text: r.ok ? 'Delivered' : 'Not delivered. Try email instead.' });
			} catch {
				thread.push({ from: 'note', text: 'Not delivered. Try email instead.' });
			}
			sending = false;
		} else {
			thread.push({ from: 'note', text: 'Opening your mail app…' });
			setTimeout(() => {
				location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Hi ${site.brand}`)}&body=${encodeURIComponent(text)}`;
			}, 500);
		}
		await scroll();
	}
	async function scroll() {
		await tick();
		list?.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
	}
</script>

{#snippet sidebar()}
	<ul class="sb-list convs">
		<li>
			<button class="sb-item conv" aria-current="true">
				<span class="av"><Mark size={20} /></span>
				<span class="ct"><b>{site.brand}</b><small>{thread.at(-1)?.text}</small></span>
			</button>
		</li>
	</ul>
{/snippet}

<div class="chat">
	<div class="app-body list" bind:this={list} role="log" aria-label="Conversation with {site.brand}">
		<p class="stamp">iMessage · Today</p>
		{#each thread as m, i (i)}
			{#if m.from === 'note'}
				<p class="delivered">{m.text}</p>
			{:else}
				<p class="bubble {m.from}" class:tail={thread[i + 1]?.from !== m.from}>{m.text}</p>
			{/if}
		{/each}
	</div>
	<form class="composer" onsubmit={send}>
		{#if M.formspree}
			<input class="mail" type="email" placeholder="Your email (so I can reply)" aria-label="Your email" bind:value={email} />
		{/if}
		<div class="field">
			<input placeholder={M.placeholder} aria-label="Message" bind:value={draft} />
			<button class="send" type="submit" aria-label="Send" disabled={!draft.trim() || sending}><Sym name="send" size={14} /></button>
		</div>
	</form>
</div>

<style>
	.conv {
		gap: 10px;
		padding: 8px 10px;
	}
	.av {
		width: 36px;
		height: 36px;
		flex: none;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: #fff;
		background: linear-gradient(145deg, #ff8a3d, #c4162f 60%, #5b2bd6);
	}
	.ct {
		min-width: 0;
		display: grid;
	}
	.ct small {
		color: var(--text-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 11.5px;
	}
	.chat {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
	.list {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 12px 16px;
	}
	.stamp {
		margin: 0 0 8px;
		text-align: center;
		color: var(--text-3);
		font-size: 11px;
	}
	.bubble {
		max-width: 72%;
		margin: 0;
		padding: 7px 12px;
		border-radius: 18px;
		font-size: 14px;
		line-height: 1.35;
		letter-spacing: -0.15px;
		user-select: text;
		animation: in 0.32s var(--ease-spring);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.96);
		}
	}
	.them {
		align-self: flex-start;
		background: var(--surface-3);
	}
	.me {
		align-self: flex-end;
		background: var(--accent);
		color: #fff;
	}
	.them.tail {
		border-bottom-left-radius: 6px;
		margin-bottom: 6px;
	}
	.me.tail {
		border-bottom-right-radius: 6px;
		margin-bottom: 6px;
	}
	.delivered {
		align-self: flex-end;
		margin: -2px 4px 6px;
		font-size: 11px;
		color: var(--text-3);
	}
	.composer {
		flex: none;
		display: grid;
		gap: 6px;
		padding: 10px 14px 14px;
	}
	.mail,
	.field input {
		width: 100%;
		height: 32px;
		padding: 0 14px;
		border: 0;
		border-radius: 999px;
		background: var(--surface-2);
		box-shadow: inset 0 0 0 0.5px var(--hairline);
		color: var(--text);
		font-size: 14px;
		outline: none;
	}
	.mail:focus,
	.field input:focus {
		box-shadow: var(--focus-ring);
	}
	.field {
		position: relative;
	}
	.field input {
		padding-right: 40px;
	}
	.send {
		position: absolute;
		right: 4px;
		top: 4px;
		width: 24px;
		height: 24px;
		border: 0;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--accent);
		color: #fff;
		transition:
			transform 0.14s var(--ease-out),
			opacity 0.14s;
	}
	.send:disabled {
		opacity: 0.35;
	}
	.send:active {
		transform: scale(0.9);
	}
</style>
