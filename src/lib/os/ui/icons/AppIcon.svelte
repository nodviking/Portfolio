<script lang="ts" module>
	/** Superellipse (n = 5) in a 64-unit box: the macOS icon outline. */
	function squircle(size: number, inset = 0) {
		const n = 5;
		const r = size / 2 - inset;
		const c = size / 2;
		let d = '';
		for (let i = 0; i < 96; i++) {
			const t = (i / 96) * Math.PI * 2;
			const ct = Math.cos(t);
			const st = Math.sin(t);
			const x = c + r * Math.sign(ct) * Math.abs(ct) ** (2 / n);
			const y = c + r * Math.sign(st) * Math.abs(st) ** (2 / n);
			d += `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
		}
		return d + 'Z';
	}
	const SQ = squircle(64, 2);
	const SQ_RIM = squircle(64, 2.6);

	/** Gradient pairs for the rounded-square app icons. */
	const BASE: Record<string, [string, string]> = {
		finder: ['#5ac8fa', '#1a6dff'],
		launchpad: ['#5b6478', '#262a36'],
		safari: ['#ffffff', '#dfe6f0'],
		messages: ['#6ff27f', '#16b83c'],
		notes: ['#fffdf5', '#f1ede2'],
		photos: ['#ffffff', '#eceef3'],
		terminal: ['#3b3f47', '#15171b'],
		textedit: ['#ffffff', '#e9ebef'],
		preview: ['#8fd3ff', '#3d7bf5'],
		contacts: ['#c8a27a', '#8b6440'],
		resume: ['#ffffff', '#eceff3'],
		link: ['#9fb4ff', '#4f6bff'],
		app: ['#b6bcc8', '#6f7787']
	};
</script>

<script lang="ts">
	import type { IconName } from './names.ts';

	let { name, size = 64, class: cls = '' }: { name: IconName; size?: number; class?: string } = $props();
	const uid = $props.id();
	const id = (s: string) => `${uid}-${s}`;
	const url = (s: string) => `url(#${uid}-${s})`;
	const base = $derived(BASE[name] ?? BASE.app);
	const isSquare = $derived(!['trash', 'trash-full', 'folder', 'text', 'pdf', 'vcf', 'storeenv', 'icurus'].includes(name));
</script>

{#if name === 'storeenv' || name === 'icurus'}
	<img
		class="app-icon {cls}"
		src="/dock/{name}.png"
		alt=""
		width={size}
		height={size}
		draggable="false"
		decoding="async"
	/>
{:else}
	<svg class="app-icon {cls}" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
		<defs>
			<linearGradient id={id('base')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color={base[0]} />
				<stop offset="1" stop-color={base[1]} />
			</linearGradient>
			<linearGradient id={id('hl')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#fff" stop-opacity=".42" />
				<stop offset=".5" stop-color="#fff" stop-opacity="0" />
			</linearGradient>
			<linearGradient id={id('rim')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#fff" stop-opacity=".9" />
				<stop offset=".4" stop-color="#fff" stop-opacity=".15" />
				<stop offset="1" stop-color="#fff" stop-opacity=".4" />
			</linearGradient>
			<linearGradient id={id('folder')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#7cc4ff" />
				<stop offset="1" stop-color="#2f8cf0" />
			</linearGradient>
			<linearGradient id={id('folderBack')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#4aa3f5" />
				<stop offset="1" stop-color="#1f6fd1" />
			</linearGradient>
			<linearGradient id={id('blue')} x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#5fd0ff" />
				<stop offset="1" stop-color="#1f5fff" />
			</linearGradient>
			<linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#ffb36b" />
				<stop offset="1" stop-color="#ff5f8a" />
			</linearGradient>
			<linearGradient id={id('glassbin')} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#f4f7fb" stop-opacity=".9" />
				<stop offset="1" stop-color="#b9c2cf" stop-opacity=".75" />
			</linearGradient>
			<clipPath id={id('clip')}><path d={SQ} /></clipPath>
		</defs>

		{#if isSquare}
			<path d={SQ} fill={url('base')} />
		{/if}

		{#if name === 'finder'}
			<!-- Folder outline with a lens: "find things". -->
			<path d="M15 22a3 3 0 0 1 3-3h8l3 3h17a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3Z" fill="#fff" opacity=".95" />
			<path d="M15 27h34" stroke="#1a6dff" stroke-opacity=".25" stroke-width="2" />
			<circle cx="31" cy="35" r="6.5" fill="none" stroke="#1a6dff" stroke-width="3" />
			<path d="m36 40 5 5" stroke="#1a6dff" stroke-width="3.4" stroke-linecap="round" />
		{:else if name === 'launchpad'}
			{#each [0, 1, 2] as r (r)}
				{#each [0, 1, 2] as c (c)}
					<rect
						x={16 + c * 11.5}
						y={16 + r * 11.5}
						width="8.5"
						height="8.5"
						rx="2.6"
						fill={['#ff6b6b', '#ffb84d', '#ffe066', '#6bdc8b', '#5ac8fa', '#7b8cff', '#c38bff', '#ff8fc7', '#ffffff'][r * 3 + c]}
					/>
				{/each}
			{/each}
		{:else if name === 'safari'}
			<!-- Globe with meridians. -->
			<circle cx="32" cy="32" r="20" fill={url('blue')} />
			<g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6">
				<ellipse cx="32" cy="32" rx="9" ry="20" />
				<path d="M12 32h40M15 22h34M15 42h34" />
				<circle cx="32" cy="32" r="20" />
			</g>
		{:else if name === 'messages'}
			<path
				d="M32 15c-10.5 0-19 6.9-19 15.4 0 5 2.9 9.4 7.4 12.2-.4 2.6-1.8 5-3.9 6.6 3.9.2 7.4-1.2 9.8-3.5 1.8.4 3.7.6 5.7.6 10.5 0 19-6.9 19-15.5S42.5 15 32 15Z"
				fill="#fff"
			/>
		{:else if name === 'notes'}
			<rect width="64" height="19" fill="#ffd23f" clip-path={url('clip')} />
			<g stroke="#c9c2b0" stroke-width="1.4">
				<path d="M12 30h40M12 38h40M12 46h40M12 54h26" />
			</g>
		{:else if name === 'photos'}
			<rect x="12" y="14" width="40" height="36" rx="7" fill={url('sky')} />
			<circle cx="40" cy="25" r="4.5" fill="#fff6d6" />
			<path d="M12 44 25 30l9 10 5-5 13 12v1a7 7 0 0 1-7 7H19a7 7 0 0 1-7-7Z" fill="#3b2a6b" opacity=".85" />
		{:else if name === 'terminal'}
			<path d="M16 22l9 7-9 7" fill="none" stroke="#e7ffe9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
			<path d="M29 40h15" stroke="#e7ffe9" stroke-width="3.4" stroke-linecap="round" />
		{:else if name === 'textedit'}
			<g stroke="#b8bec9" stroke-width="1.6">
				<path d="M14 18h30M14 25h36M14 32h33M14 39h22" />
			</g>
			<path d="m36 50 16-16 4 4-16 16-6 2Z" fill="#ffb02e" />
			<path d="m52 34 2.5-2.5a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L56 38Z" fill="#ff6b6b" />
		{:else if name === 'preview'}
			<rect x="15" y="17" width="28" height="32" rx="4" fill="#fff" opacity=".7" transform="rotate(-8 29 33)" />
			<rect x="21" y="15" width="28" height="32" rx="4" fill="#fff" />
			<rect x="25" y="20" width="20" height="14" rx="2" fill="#bfe3ff" />
			<path d="M25 31l6-6 5 5 3-3 6 6v1H25Z" fill="#3d7bf5" opacity=".7" />
			<path d="M25 39h20M25 43h13" stroke="#c4cad4" stroke-width="1.6" />
		{:else if name === 'contacts'}
			<rect x="14" y="12" width="36" height="42" rx="5" fill="#fff6ea" />
			<circle cx="32" cy="28" r="7" fill="#8b6440" />
			<path d="M20 47c1.5-6.5 6.4-10 12-10s10.5 3.5 12 10Z" fill="#8b6440" />
		{:else if name === 'resume'}
			<path d="M18 10h20l10 10v32a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z" fill="#fff" stroke="#d6dae2" />
			<path d="M38 10v8a2 2 0 0 0 2 2h8" fill="#e8ebf0" />
			<rect x="20" y="24" width="20" height="10" rx="3" fill="#ff7a33" />
			<text x="30" y="31.8" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff" font-family="-apple-system, Inter Variable, sans-serif">CV</text>
			<path d="M20 40h22M20 45h18M20 50h12" stroke="#c4cad4" stroke-width="1.6" />
		{:else if name === 'link'}
			<circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="2.4" />
			<path d="M17 32h30M32 17c-5 5-5 25 0 30M32 17c5 5 5 25 0 30" fill="none" stroke="#fff" stroke-width="2" />
		{:else if name === 'app'}
			<rect x="18" y="18" width="12" height="12" rx="3" fill="#fff" opacity=".9" />
			<rect x="34" y="18" width="12" height="12" rx="3" fill="#fff" opacity=".7" />
			<rect x="18" y="34" width="12" height="12" rx="3" fill="#fff" opacity=".7" />
			<rect x="34" y="34" width="12" height="12" rx="3" fill="#fff" opacity=".5" />
		{:else if name === 'trash' || name === 'trash-full'}
			<!-- Translucent glass bin. -->
			<path d="M14 18h36l-3.4 36a4 4 0 0 1-4 3.6H21.4a4 4 0 0 1-4-3.6Z" fill={url('glassbin')} stroke="#fff" stroke-opacity=".8" />
			{#if name === 'trash-full'}
				<path d="M17 18c3-6 8-2 11-6 3 3 7-1 10 3 3-2 7 0 9 3Z" fill="#f3f0e6" stroke="#cfc8b8" />
				<path d="M22 19l6-5 4 5M33 18l5-4 5 4" fill="#e9eef8" stroke="#c7cfdc" />
			{/if}
			<path d="M24 24l1.2 27M32 24v27M40 24l-1.2 27" stroke="#8a95a8" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round" />
			<rect x="12" y="15" width="40" height="5" rx="2.5" fill="#f7f9fc" stroke="#c3cad6" />
		{:else if name === 'folder'}
			<path d="M6 16a4 4 0 0 1 4-4h14l5 5h25a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill={url('folderBack')} />
			<path d="M6 24a4 4 0 0 1 4-4h44a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill={url('folder')} />
			<path d="M6.5 24.5a4 4 0 0 1 3.5-3.9h44a4 4 0 0 1 3.5 3.9" fill="none" stroke="#fff" stroke-opacity=".55" />
		{:else if name === 'text' || name === 'pdf' || name === 'vcf'}
			<path d="M15 6h24l11 11v38a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z" fill="#fff" stroke="#d3d8e0" />
			<path d="M39 6v9a2 2 0 0 0 2 2h9" fill="#eef0f4" stroke="#d3d8e0" />
			{#if name === 'text'}
				<path d="M18 24h24M18 30h26M18 36h22M18 42h25M18 48h14" stroke="#b9c0cc" stroke-width="1.6" />
			{:else if name === 'pdf'}
				<path d="M18 22h22M18 27h26M18 32h18" stroke="#c4cad4" stroke-width="1.6" />
				<rect x="16" y="40" width="22" height="11" rx="2.5" fill="#e5483b" />
				<text x="27" y="48.3" text-anchor="middle" font-size="7.4" font-weight="700" fill="#fff" font-family="-apple-system, Inter Variable, sans-serif">PDF</text>
			{:else}
				<circle cx="31" cy="29" r="7" fill="#9aa4b4" />
				<path d="M19 48c1.4-6.6 6.2-10 12-10s10.6 3.4 12 10Z" fill="#9aa4b4" />
			{/if}
		{/if}

		{#if isSquare}
			<path d={SQ} fill={url('hl')} />
			<path d={SQ_RIM} fill="none" stroke={url('rim')} stroke-width="1" opacity=".8" />
		{/if}
	</svg>
{/if}

<style>
	.app-icon {
		display: block;
		filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.25)) drop-shadow(0 4px 8px rgb(0 0 0 / 0.18));
	}
	/* Bitmap icons fill their box edge to edge; inset them to match the SVG squircle (2 units of 64). */
	img.app-icon {
		padding: calc(100% * 2 / 64);
		box-sizing: border-box;
	}
</style>
