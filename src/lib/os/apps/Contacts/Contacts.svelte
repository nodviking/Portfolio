<script lang="ts">
	/** Contacts card (Contact.vcf), built from site.ts and contact.ts. */
	import { contact } from '#lib/data/contact.ts';
	import { site } from '#lib/data/site.ts';
	import { openApp } from '../../actions.ts';
	import Mark from '../../ui/Mark.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();
	chrome.hideTitle = true;
	$effect(() => wm.setTitle(win.id, `${site.brand}.vcf`));

	const rows = [
		{ k: 'email', v: site.email, href: `mailto:${site.email}` },
		{ k: 'GitHub', v: site.github.replace('https://', ''), href: site.github },
		{ k: 'LinkedIn', v: site.linkedin.replace('https://www.', ''), href: site.linkedin },
		{ k: 'design', v: site.designPortfolio.replace('https://', '').replace(/\/$/, ''), href: site.designPortfolio },
		{ k: 'location', v: site.location },
		{ k: 'time zone', v: `${site.timeZoneLabel} (${site.timeZone})` }
	];
</script>

<div class="app-body card">
	<header>
		<div class="av"><Mark size={40} /></div>
		<div>
			<h3>{site.brand}</h3>
			<p>{site.role}</p>
		</div>
	</header>
	<div class="actions">
		<button class="act" onclick={() => openApp('messages')}><span><Sym name="compose" /></span>message</button>
		<a class="act" href="mailto:{site.email}"><span><Sym name="mail" /></span>mail</a>
		<a class="act" href={site.github} target="_blank" rel="noopener noreferrer"><span><Sym name="globe" /></span>github</a>
	</div>
	<dl>
		{#each rows as r (r.k)}
			<div class="row">
				<dt>{r.k}</dt>
				<dd>{#if r.href}<a href={r.href} target="_blank" rel="noopener noreferrer">{r.v}</a>{:else}{r.v}{/if}</dd>
			</div>
		{/each}
	</dl>
	<p class="note">{contact.headline.first} {contact.headline.boxed.toLowerCase()} something.</p>
</div>

<style>
	.card {
		padding: 22px 28px;
	}
	header {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.av {
		width: 72px;
		height: 72px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: #fff;
		background: linear-gradient(145deg, #ff8a3d, #c4162f 60%, #5b2bd6);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35);
	}
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 24px;
		letter-spacing: -0.02em;
	}
	header p {
		margin: 2px 0 0;
		color: var(--text-2);
	}
	.actions {
		display: flex;
		gap: 10px;
		margin: 18px 0 10px;
	}
	.act {
		display: grid;
		justify-items: center;
		gap: 4px;
		width: 72px;
		padding: 8px 0;
		border: 0;
		border-radius: 12px;
		background: var(--surface-2);
		color: var(--accent);
		font-size: 11px;
		text-decoration: none;
		transition: transform 0.14s var(--ease-out);
	}
	.act:active {
		transform: scale(0.97);
	}
	.act span {
		width: 30px;
		height: 30px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--accent);
		color: #fff;
	}
	dl {
		margin: 8px 0 0;
	}
	.row {
		display: grid;
		grid-template-columns: 90px 1fr;
		gap: 12px;
		padding: 7px 0;
		border-bottom: 0.5px solid var(--hairline);
	}
	dt {
		text-align: right;
		color: var(--text-2);
		font-size: 12px;
	}
	dd {
		margin: 0;
		user-select: text;
	}
	a {
		color: var(--accent);
		text-decoration: none;
	}
	.note {
		margin-top: 18px;
		color: var(--text-3);
		font-size: 12px;
	}
</style>
