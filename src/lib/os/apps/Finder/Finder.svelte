<script lang="ts">
	/**
	 * Finder: Favorites + Tags sidebar, icon / list / gallery views, back & forward, a path bar, search.
	 * Opening a folder navigates in place with a 200 ms slide-and-fade.
	 */
	import { tick, untrack } from 'svelte';
	import { openTarget } from '../../actions.ts';
	import { crumbs, folder, TAGS, type FsItem } from '../../fs.ts';
	import { gsap } from '../../motion/springs.ts';
	import { system } from '../../stores/system.svelte.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import AppIcon from '../../ui/icons/AppIcon.svelte';
	import QuickLook from '../../ui/QuickLook.svelte';
	import Sym from '../../ui/Sym.svelte';
	import { useChrome } from '../../window/context.svelte.ts';
	import type { AppProps } from '../registry.ts';

	let { win, props }: AppProps = $props();
	const chrome = useChrome();

	const initial = untrack(() => (props.path as string) ?? 'desktop');
	let history = $state<string[]>([initial]);
	let at = $state(0);
	const path = $derived(history[at]);
	const dir = $derived(folder(path) ?? folder('desktop')!);
	let q = $state('');
	let selected = $state<string | null>(null);
	let body = $state<HTMLElement>();
	let ql = $state<{ index: number; origin: DOMRect | null } | null>(null);

	const view = $derived(((props.view as string) ?? dir.view ?? 'icons') as 'icons' | 'list' | 'gallery');
	const items = $derived(dir.items().filter((i) => !q.trim() || i.name.toLowerCase().includes(q.toLowerCase().trim())));
	const sel = $derived(items.find((i) => i.id === selected) ?? (view === 'gallery' ? items[0] : undefined));
	const images = $derived(items.filter((i) => typeof i.icon !== 'string'));

	// Opening a different folder from outside (desktop, menu) navigates this window.
	let lastProp = initial;
	$effect(() => {
		const p = props.path as string | undefined;
		if (p && p !== lastProp) {
			lastProp = p;
			go(p);
		}
	});
	$effect(() => {
		wm.setTitle(win.id, dir.name);
		chrome.title = dir.name;
	});

	function setView(v: string) {
		wm.patch(win.id, { props: { ...props, view: v } });
	}

	async function go(p: string, dirn: 1 | -1 = 1) {
		if (!folder(p) || p === path) return;
		history = [...history.slice(0, at + 1), p];
		at = history.length - 1;
		await navigated(dirn);
	}
	function back() {
		if (at === 0) return;
		at--;
		navigated(-1);
	}
	function fwd() {
		if (at >= history.length - 1) return;
		at++;
		navigated(1);
	}
	/** Each folder opens in its own default view; then slide-and-fade the new contents in. */
	async function navigated(d: 1 | -1) {
		selected = null;
		q = '';
		lastProp = history[at];
		wm.patch(win.id, { props: { ...props, path: history[at], view: undefined } });
		await tick();
		if (body && !system.reduced) gsap.fromTo(body, { x: 18 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.2, ease: 'power3.out', clearProps: 'transform' });
	}

	function open(item: FsItem, el?: Element | null) {
		if (item.path) go(item.path);
		else openTarget(item.open, el);
	}

	function quickLook(item: FsItem | undefined) {
		if (!item || typeof item.icon === 'string') return;
		const i = images.findIndex((x) => x.id === item.id);
		const el = body?.querySelector(`[data-id="${item.id}"] .thumb, [data-id="${item.id}"] img`);
		ql = { index: Math.max(0, i), origin: el?.getBoundingClientRect() ?? null };
	}

	function key(e: KeyboardEvent) {
		if (ql) return;
		const i = items.findIndex((x) => x.id === selected);
		const cols = view === 'icons' && body ? Math.max(1, Math.floor((body.clientWidth - 24) / 104)) : 1;
		let n = i;
		if (e.key === 'ArrowRight') n = view === 'list' ? i : i + 1;
		else if (e.key === 'ArrowLeft') n = view === 'list' ? i : i - 1;
		else if (e.key === 'ArrowDown') n = e.metaKey && sel ? i : i + (view === 'gallery' ? 1 : cols);
		else if (e.key === 'ArrowUp' && e.metaKey) return void (dir.parent && go(dir.parent, -1));
		else if (e.key === 'ArrowUp') n = i - (view === 'gallery' ? 1 : cols);
		else if (e.key === 'Enter' || (e.key === 'ArrowDown' && e.metaKey)) return void (sel && open(sel, body?.querySelector(`[data-id="${sel.id}"]`)));
		else if (e.key === ' ') {
			e.preventDefault();
			return quickLook(sel);
		} else if (e.key === '[' && e.metaKey) return back();
		else if (e.key === ']' && e.metaKey) return fwd();
		else return;
		e.preventDefault();
		const next = items[Math.min(items.length - 1, Math.max(0, n < 0 && i < 0 ? 0 : n))];
		if (next) {
			selected = next.id;
			body?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.scrollIntoView({ block: 'nearest' });
		}
	}

	const favorites = [
		{ path: 'desktop', name: 'Desktop', sym: 'home' as const },
		{ path: 'projects', name: 'Projects', sym: 'folder' as const },
		{ path: 'clients', name: 'Client Work', sym: 'folder' as const },
		{ path: 'design', name: 'Design', sym: 'photo' as const },
		{ path: 'downloads', name: 'Downloads', sym: 'down' as const },
		{ path: 'applications', name: 'Applications', sym: 'app' as const }
	];
	chrome.sidebar = sidebar;
	chrome.toolbar = toolbar;
	chrome.sidebarWidth = 190;
</script>

{#snippet sidebar()}
	<p class="sb-head">Favorites</p>
	<ul class="sb-list">
		{#each favorites as f (f.path)}
			<li>
				<button class="sb-item" aria-current={path === f.path} onclick={() => go(f.path)}>
					<span class="sb-ic"><Sym name={f.sym} /></span>{f.name}
				</button>
			</li>
		{/each}
	</ul>
	<p class="sb-head">Tags</p>
	<ul class="sb-list">
		{#each TAGS as t (t.id)}
			<li>
				<button class="sb-item" aria-current={path === `tags/${t.id}`} onclick={() => go(`tags/${t.id}`)}>
					<span class="sb-ic" style="color:{t.color}"><Sym name="tag" size={12} /></span>{t.name}
				</button>
			</li>
		{/each}
	</ul>
	<p class="sb-head">Locations</p>
	<ul class="sb-list">
		<li>
			<button class="sb-item" aria-current={path === 'trash'} onclick={() => go('trash')}><span class="sb-ic"><Sym name="trash" /></span>Trash</button>
		</li>
	</ul>
{/snippet}

{#snippet toolbar()}
	<div class="tool-group" role="group" aria-label="Navigation">
		<button class="tool" aria-label="Back" disabled={at === 0} onclick={back}><Sym name="back" /></button>
		<button class="tool" aria-label="Forward" disabled={at >= history.length - 1} onclick={fwd}><Sym name="fwd" /></button>
	</div>
	<span class="spacer"></span>
	<div class="tool-group" role="group" aria-label="View">
		<button class="tool" aria-label="Icons" aria-pressed={view === 'icons'} onclick={() => setView('icons')}><Sym name="grid" /></button>
		<button class="tool" aria-label="List" aria-pressed={view === 'list'} onclick={() => setView('list')}><Sym name="list" /></button>
		<button class="tool" aria-label="Gallery" aria-pressed={view === 'gallery'} onclick={() => setView('gallery')}><Sym name="gallery" /></button>
	</div>
	<label class="tool-search">
		<Sym name="search" size={14} />
		<input placeholder="Search" aria-label="Search {dir.name}" bind:value={q} />
	</label>
{/snippet}

{#snippet icon(item: FsItem, size: number)}
	{#if typeof item.icon === 'string'}
		<AppIcon name={item.icon} {size} />
	{:else}
		<img class="thumb" src={item.icon.img} alt="" loading="lazy" decoding="async" style="width:{size}px;height:{size * 0.75}px" />
	{/if}
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div class="finder" role="region" aria-label="{dir.name} folder" tabindex="0" onkeydown={key}>
	<div class="app-body" bind:this={body}>
		{#if !items.length}
			<p class="empty">{path === 'trash' ? (system.trashFull ? 'Nice try. Nothing here gets deleted.' : 'Trash is empty') : q ? 'No matches' : 'This folder is empty'}</p>
		{:else if view === 'icons'}
			<ul class="icons" role="listbox" aria-label="Items">
				{#each items as item (item.id)}
					<li
						role="option"
						aria-selected={selected === item.id}
						data-id={item.id}
						class="it"
						onclick={() => (selected = item.id)}
						ondblclick={(e) => open(item, e.currentTarget.querySelector('.ico'))}
						onkeydown={() => {}}
					>
						<span class="ico">{@render icon(item, 56)}</span>
						<span class="nm">{item.name}</span>
					</li>
				{/each}
			</ul>
		{:else if view === 'list'}
			<table class="list">
				<thead>
					<tr><th>Name</th><th>Kind</th><th>Date</th><th>Company</th></tr>
				</thead>
				<tbody>
					{#each items as item, i (item.id)}
						<tr
							data-id={item.id}
							class:odd={i % 2}
							class:sel={selected === item.id}
							aria-selected={selected === item.id}
							onclick={() => (selected = item.id)}
							ondblclick={(e) => open(item, e.currentTarget)}
						>
							<td class="n"><span class="li">{@render icon(item, 18)}</span>{item.name}</td>
							<td>{item.kind}</td>
							<td>{item.date ?? '—'}</td>
							<td>{item.company ?? '—'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<div class="gallery">
				<div class="stage">
					{#if sel}
						<div class="big">
							{#if typeof sel.icon === 'string'}<AppIcon name={sel.icon} size={150} />{:else}<img src={sel.icon.img} alt={sel.name} />{/if}
						</div>
						<p class="gname">{sel.name}</p>
						<p class="gkind">{sel.kind}{sel.company ? ` · ${sel.company}` : ''}</p>
						<button class="btn" onclick={() => open(sel, body?.querySelector('.big'))}>Open</button>
					{/if}
				</div>
				<ul class="strip" role="listbox" aria-label="Items">
					{#each items as item (item.id)}
						<li
							role="option"
							aria-selected={sel?.id === item.id}
							data-id={item.id}
							onclick={() => (selected = item.id)}
							ondblclick={() => open(item)}
							onkeydown={() => {}}
						>
							{@render icon(item, 44)}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
	<nav class="pathbar" aria-label="Path">
		{#each crumbs(path) as c, i (c.path)}
			{#if i}<span class="chev" aria-hidden="true">›</span>{/if}
			<button onclick={() => go(c.path, -1)}><Sym name="folder" size={12} />{c.name}</button>
		{/each}
		<span class="spacer"></span>
		<span class="count">{items.length} item{items.length === 1 ? '' : 's'}</span>
	</nav>
	{#if ql && images.length}
		<QuickLook items={images.map((x) => ({ src: (x.icon as { img: string }).img, name: x.name, meta: x.kind }))} bind:index={ql.index} origin={ql.origin} onclose={() => (ql = null)} />
	{/if}
</div>

<style>
	.finder {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		outline: none;
	}
	.icons {
		list-style: none;
		margin: 0;
		padding: 14px 12px;
		display: grid;
		grid-template-columns: repeat(auto-fill, 104px);
		gap: 8px 0;
		justify-content: start;
	}
	.it {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		padding: 6px 4px;
	}
	.ico {
		width: 76px;
		height: 66px;
		display: grid;
		place-items: center;
		border-radius: 10px;
		transition: background-color 0.12s;
	}
	.thumb {
		object-fit: cover;
		border-radius: 6px;
		box-shadow:
			0 0 0 0.5px var(--hairline),
			0 2px 6px rgb(0 0 0 / 0.18);
	}
	.nm {
		max-width: 100px;
		padding: 1px 6px;
		border-radius: 5px;
		text-align: center;
		font-size: 12px;
		line-height: 1.3;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.it[aria-selected='true'] .ico {
		background: var(--sel-soft);
	}
	.it[aria-selected='true'] .nm {
		background: var(--accent);
		color: #fff;
	}
	.list {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
	}
	th {
		position: sticky;
		top: 0;
		z-index: 1;
		text-align: left;
		font-weight: 500;
		font-size: 12px;
		color: var(--text-2);
		padding: 6px 12px;
		background: var(--surface-solid);
		border-bottom: 0.5px solid var(--hairline);
	}
	td {
		padding: 4px 12px;
		white-space: nowrap;
		color: var(--text-2);
		max-width: 260px;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	td.n {
		color: var(--text);
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.li {
		display: grid;
		width: 18px;
	}
	.li :global(img) {
		width: 18px !important;
		height: 14px !important;
	}
	tr.odd {
		background: var(--surface-2);
	}
	tr.sel,
	tr.sel td {
		background: var(--accent);
		color: #fff;
	}
	tr.sel td:first-child {
		border-radius: 8px 0 0 8px;
	}
	tr.sel td:last-child {
		border-radius: 0 8px 8px 0;
	}
	.gallery {
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.stage {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 16px;
	}
	.big {
		display: grid;
		place-items: center;
		min-height: 0;
	}
	.big img {
		max-width: 100%;
		max-height: 260px;
		border-radius: 10px;
		box-shadow: 0 8px 30px rgb(0 0 0 / 0.25);
	}
	.gname {
		margin: 8px 0 0;
		font-size: 15px;
		font-weight: 600;
		letter-spacing: -0.23px;
		text-align: center;
	}
	.gkind {
		margin: 0 0 6px;
		color: var(--text-2);
		font-size: 12px;
	}
	.strip {
		list-style: none;
		margin: 0;
		padding: 10px 12px;
		display: flex;
		gap: 8px;
		overflow-x: auto;
		border-top: 0.5px solid var(--hairline);
	}
	.strip li {
		flex: none;
		display: grid;
		place-items: center;
		width: 60px;
		height: 52px;
		border-radius: 8px;
	}
	.strip li[aria-selected='true'] {
		background: var(--sel-soft);
		box-shadow: inset 0 0 0 2px var(--accent);
	}
	.pathbar {
		flex: none;
		display: flex;
		align-items: center;
		gap: 2px;
		height: 28px;
		padding: 0 10px;
		border-top: 0.5px solid var(--hairline);
		font-size: 11.5px;
		color: var(--text-2);
		overflow: hidden;
	}
	.pathbar button {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border: 0;
		background: none;
		padding: 2px 4px;
		border-radius: 4px;
		color: inherit;
		white-space: nowrap;
	}
	.pathbar button:hover {
		background: var(--surface-3);
		color: var(--text);
	}
	.chev {
		color: var(--text-3);
	}
	.count {
		white-space: nowrap;
	}
</style>
