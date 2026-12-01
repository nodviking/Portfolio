<script lang="ts">
	/**
	 * The portfolio as plain semantic HTML. Prerendered into the page for crawlers and no-JS visitors; hidden as
	 * soon as JavaScript runs (os.css). Reads the same data files as the desktop.
	 */
	import { aboutParagraph } from '#lib/data/about.ts';
	import { clients } from '#lib/data/clients.ts';
	import { displayDates, experience } from '#lib/data/experience.ts';
	import { faq } from '#lib/data/faq.ts';
	import { heroIntro } from '#lib/data/hero.ts';
	import { projects } from '#lib/data/projects.ts';
	import { site, socials } from '#lib/data/site.ts';
	import { stack } from '#lib/data/stack.ts';
	import { features, storeenv } from '#lib/data/storeenv.ts';

	const shown = (s: string) => !s.startsWith('TODO');
</script>

<main class="os-fallback">
	<header>
		<h1>{site.brand}</h1>
		<p>{site.role} · {site.location}</p>
		{#each heroIntro as line (line)}<p class="lead">{line}</p>{/each}
	</header>

	<section aria-labelledby="fb-about">
		<h2 id="fb-about">About</h2>
		<p>{aboutParagraph}</p>
	</section>

	<section aria-labelledby="fb-storeenv">
		<h2 id="fb-storeenv">{storeenv.title}: {storeenv.subtitle}</h2>
		<ul>
			{#each features as f (f.title)}<li><strong>{f.title}.</strong> {f.body}</li>{/each}
		</ul>
		<p>{#each storeenv.links as l, i (l.href)}{i ? ' · ' : ''}<a href={l.href}>{l.label}</a>{/each}</p>
	</section>

	<section aria-labelledby="fb-work">
		<h2 id="fb-work">Client work</h2>
		<ul>
			{#each clients as c (c.slug)}
				<li><a href="/work/{c.slug}">{c.name}</a> — {c.category}. {c.description}</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="fb-projects">
		<h2 id="fb-projects">Projects</h2>
		<ul>
			{#each projects.filter((p) => shown(p.tagline)) as p (p.slug)}
				<li><strong>{p.name}</strong> — {p.tagline}</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="fb-exp">
		<h2 id="fb-exp">Experience</h2>
		<ul>
			{#each experience as e (e.role)}
				<li><strong>{e.role}</strong>, {e.org}{displayDates(e.dates) ? ` (${displayDates(e.dates)})` : ''}{e.body ? ` — ${e.body}` : ''}</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="fb-stack">
		<h2 id="fb-stack">Stack</h2>
		<dl>
			{#each stack as s (s.key)}<dt>{s.key}</dt><dd>{s.tags.join(', ')}</dd>{/each}
		</dl>
	</section>

	<section aria-labelledby="fb-faq">
		<h2 id="fb-faq">FAQ</h2>
		<dl>
			{#each faq as f (f.q)}<dt>{f.q}</dt><dd>{f.a}</dd>{/each}
		</dl>
	</section>

	<footer>
		<h2>Contact</h2>
		<p>{#each socials as s, i (s.href)}{i ? ' · ' : ''}<a href={s.href}>{s.label}</a>{/each}</p>
		<p><a href="/classic">Classic site</a></p>
	</footer>
</main>

<style>
	.os-fallback {
		max-width: 720px;
		margin: 0 auto;
		padding: 48px 20px 80px;
		color: #f2f2f7;
		background: #0b0b12;
		font-size: 16px;
		line-height: 1.6;
		user-select: text;
		height: 100%;
		overflow: auto;
	}
	h1 {
		font-family: var(--font-display);
		font-size: 44px;
		letter-spacing: -0.02em;
		margin: 0;
	}
	h1,
	h2 {
		font-weight: 700;
	}
	h2 {
		font-size: 20px;
		margin: 40px 0 8px;
	}
	ul {
		list-style: disc;
		padding-left: 1.2em;
	}
	li {
		margin: 4px 0;
	}
	.lead {
		font-size: 19px;
	}
	a {
		color: #64a8ff;
	}
	dt {
		font-weight: 600;
		margin-top: 8px;
		text-transform: capitalize;
	}
	dd {
		margin: 0;
	}
</style>
