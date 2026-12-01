<script lang="ts">
	// Root layout: only the meta every page shares. Each route group brings its own stylesheet and chrome:
	// (os) is the macOS desktop at /, (classic) is the original site at /classic and /work/[slug].
	import type { Snippet } from 'svelte';
	import { site, SITE_URL } from '#lib/data/site.ts';

	let { children }: { children: Snippet } = $props();

	const personLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: site.realName,
		alternateName: site.brand,
		url: SITE_URL,
		email: `mailto:${site.email}`,
		jobTitle: 'Developer and designer',
		address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
		sameAs: [site.github, site.linkedin, site.designPortfolio]
	});
</script>

<svelte:head>
	<meta name="author" content={site.realName} />
	<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<meta property="og:site_name" content={site.brand} />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{SITE_URL}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="NOD VIKING wordmark on a near-black background" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="{SITE_URL}/og.png" />
	{@html `<script type="application/ld+json">${personLd}</script>`}
</svelte:head>

{@render children()}
