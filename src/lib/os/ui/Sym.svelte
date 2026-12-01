<script lang="ts">
	/** Small UI glyphs (SF-Symbols-like, drawn here). */
	type Name = 'back' | 'fwd' | 'grid' | 'list' | 'gallery' | 'search' | 'share' | 'reload' | 'download' | 'compose' | 'send' | 'folder' | 'home' | 'down' | 'tag' | 'clock' | 'app' | 'trash' | 'photo' | 'globe' | 'mail' | 'note' | 'person' | 'close' | 'play';
	let { name, size = 16 }: { name: Name; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	{#if name === 'back'}<path d="M10 3 5 8l5 5" />
	{:else if name === 'fwd'}<path d="m6 3 5 5-5 5" />
	{:else if name === 'grid'}<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="9" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="2.5" y="9" width="4.5" height="4.5" rx="1" /><rect x="9" y="9" width="4.5" height="4.5" rx="1" />
	{:else if name === 'list'}<path d="M5.5 4h8M5.5 8h8M5.5 12h8" /><circle cx="2.6" cy="4" r=".6" fill="currentColor" /><circle cx="2.6" cy="8" r=".6" fill="currentColor" /><circle cx="2.6" cy="12" r=".6" fill="currentColor" />
	{:else if name === 'gallery'}<rect x="2" y="2.5" width="12" height="7.5" rx="1.4" /><path d="M2.5 13h2M7 13h2M11.5 13h2" />
	{:else if name === 'search'}<circle cx="7" cy="7" r="4.5" /><path d="m10.4 10.4 3.4 3.4" />
	{:else if name === 'share'}<path d="M8 10V2M5 4.5 8 1.6l3 2.9" /><path d="M5 7H3.5v7h9V7H11" />
	{:else if name === 'reload'}<path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3" />
	{:else if name === 'download'}<path d="M8 2v8.5M4.8 7.5 8 10.7l3.2-3.2M3 13.5h10" />
	{:else if name === 'compose'}<path d="M9.5 2.5H3.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-6" /><path d="m7 9 .5-2L13 1.5 14.5 3 9 8.5Z" />
	{:else if name === 'send'}<path d="M8 13V3.5M4 7l4-4 4 4" stroke-width="2" />
	{:else if name === 'folder'}<path d="M2 4.5a1 1 0 0 1 1-1h3.2l1.3 1.3H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z" />
	{:else if name === 'home'}<path d="M2.5 7.5 8 3l5.5 4.5M4 6.5V13h8V6.5" />
	{:else if name === 'down'}<circle cx="8" cy="8" r="6" /><path d="M8 4.8v5.6M5.6 8.2 8 10.6l2.4-2.4" />
	{:else if name === 'tag'}<circle cx="8" cy="8" r="4" fill="currentColor" stroke="none" />
	{:else if name === 'clock'}<circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" />
	{:else if name === 'app'}<rect x="2.5" y="2.5" width="11" height="11" rx="3" /><path d="M5.5 8h5M8 5.5v5" />
	{:else if name === 'trash'}<path d="M3 4.5h10M6 4.5V3h4v1.5M4.2 4.5l.7 8.5h6.2l.7-8.5" />
	{:else if name === 'photo'}<rect x="2" y="3" width="12" height="10" rx="1.6" /><circle cx="10.5" cy="6" r="1.1" /><path d="m2.5 11.5 3.5-3.5 3 3 1.5-1.5 3 2.5" />
	{:else if name === 'globe'}<circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2c-2 2-2 10 0 12M8 2c2 2 2 10 0 12" />
	{:else if name === 'mail'}<rect x="2" y="3.5" width="12" height="9" rx="1.6" /><path d="m2.5 4.5 5.5 4 5.5-4" />
	{:else if name === 'note'}<rect x="3" y="2" width="10" height="12" rx="1.6" /><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" />
	{:else if name === 'person'}<circle cx="8" cy="5.5" r="2.6" /><path d="M3 13.5c.6-2.8 2.6-4.3 5-4.3s4.4 1.5 5 4.3" />
	{:else if name === 'close'}<path d="m4 4 8 8M12 4l-8 8" />
	{:else if name === 'play'}<path d="M5 3.2v9.6L12.5 8Z" fill="currentColor" />
	{/if}
</svg>
