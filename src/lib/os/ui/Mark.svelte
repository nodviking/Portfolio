<script lang="ts">
	/** nodviking mark: an original horned-helmet glyph, used where a Mac shows its logo. */
	let { size = 16, class: cls = '' }: { size?: number; class?: string } = $props();
</script>

<svg class={cls} width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
	<path d="M8 19.2C8 12.6 11.6 8.6 16 8.6s8 4 8 10.6Z" />
	<rect x="6.6" y="19.9" width="18.8" height="3.1" rx="1.55" />
	<path d="M14.7 23.6h2.6v4.1L16 29.3l-1.3-1.6Z" />
	<path d="M9.1 15.6C5.3 14.6 3.2 11.2 3.5 6.2c1.5 3.3 3.7 5 7.2 5.6Z" />
	<path d="M22.9 15.6c3.8-1 5.9-4.4 5.6-9.4-1.5 3.3-3.7 5-7.2 5.6Z" />
</svg>
