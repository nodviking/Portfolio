<script lang="ts">
	/** About This Mac, for the portfolio. */
	import { site } from '#lib/data/site.ts';
	import Mark from '../../ui/Mark.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let _: AppProps = $props();
	const chrome = useChrome();
	chrome.hideTitle = true;

	const specs = [
		{ k: 'Owner', v: site.brand },
		{ k: 'Role', v: site.role },
		{ k: 'Location', v: site.location },
		{ k: 'Version', v: site.version },
		{ k: 'Built with', v: 'SvelteKit, GSAP' }
	];
</script>

<div class="app-body about">
	<div class="mk"><Mark size={64} /></div>
	<h3>Golden Gate</h3>
	<p class="ver">nodviking OS · Version 27</p>
	<dl>
		{#each specs as s (s.k)}<div><dt>{s.k}</dt><dd>{s.v}</dd></div>{/each}
	</dl>
	<a class="btn" href="/classic" data-sveltekit-reload>View Classic Site</a>
</div>

<style>
	.about {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 4px 22px 20px;
		text-align: center;
	}
	.mk {
		width: 96px;
		height: 96px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		color: #fff;
		background: linear-gradient(145deg, #ff8a3d, #c4162f 60%, #5b2bd6);
	}
	h3 {
		margin: 14px 0 0;
		font-family: var(--font-display);
		font-size: 24px;
		letter-spacing: -0.02em;
	}
	.ver {
		margin: 2px 0 14px;
		color: var(--text-2);
		font-size: 12px;
	}
	dl {
		margin: 0 0 16px;
		font-size: 12px;
		display: grid;
		gap: 3px;
	}
	dl div {
		display: grid;
		grid-template-columns: 80px 1fr;
		gap: 10px;
	}
	dt {
		text-align: right;
		color: var(--text-2);
	}
	dd {
		margin: 0;
		text-align: left;
	}
	.btn {
		text-decoration: none;
	}
</style>
