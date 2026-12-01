<script lang="ts">
	import About from '#lib/components/sections/About.svelte';
	import Clients from '#lib/components/sections/Clients.svelte';
	import Contact from '#lib/components/sections/Contact.svelte';
	import DesignRoots from '#lib/components/sections/DesignRoots.svelte';
	import Faq from '#lib/components/sections/Faq.svelte';
	import Experience from '#lib/components/sections/Experience.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Lab from '#lib/components/sections/Lab.svelte';
	import Numbers from '#lib/components/sections/Numbers.svelte';
	import Stack from '#lib/components/sections/Stack.svelte';
	import StoreEnv from '#lib/components/sections/StoreEnv.svelte';
	import ScrollWords from '#lib/components/sections/ScrollWords.svelte';
	import Seo from '#lib/components/ui/Seo.svelte';
</script>

<Seo title="nodviking — classic site" path="/classic" />

<Hero />
<About />
<ScrollWords />
<StoreEnv />
<Clients />
<Lab />
<Experience />
<Stack />
<Numbers />
<DesignRoots />
<Faq />
<Contact />
