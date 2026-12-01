<script lang="ts">
	/** Get Info for a desktop item. */
	import { desktopItems } from '#lib/data/desktop.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import { apps, type AppId, type AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();
	const item = $derived(desktopItems.find((d) => d.id === props.id));
	$effect(() => {
		const t = `${item?.name ?? 'Item'} Info`;
		wm.setTitle(win.id, t);
		chrome.title = t;
	});
</script>

{#if item}
	<div class="app-body info">
		<AppIcon name={item.icon} size={72} />
		<h3>{item.name}</h3>
		<dl>
			<div><dt>Kind</dt><dd>{item.kind}</dd></div>
			<div><dt>Where</dt><dd>Desktop</dd></div>
			<div><dt>Opens with</dt><dd>{apps[item.opens.app as AppId]?.name ?? '—'}</dd></div>
			<div><dt>Created</dt><dd>2026</dd></div>
		</dl>
	</div>
{/if}

<style>
	.info {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 10px 18px;
	}
	h3 {
		margin: 8px 0 12px;
		font-size: 15px;
	}
	dl {
		width: 100%;
		margin: 0;
		font-size: 12px;
		display: grid;
		gap: 5px;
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
	}
</style>
