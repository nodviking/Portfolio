<script lang="ts">
	/**
	 * Terminal: a working prompt over the virtual filesystem. help · whoami · ls · cd · pwd · cat · open · projects ·
	 * contact · clear · history · storeenv --demo · sudo hire-me. ↑/↓ history, Tab completion. JetBrains Mono / SF Mono.
	 */
	import { tick } from 'svelte';
	import { experience } from '#lib/data/experience.ts';
	import { projects } from '#lib/data/projects.ts';
	import { site, socials } from '#lib/data/site.ts';
	import { secretCipher, terminal as demo } from '#lib/data/storeenv.ts';
	import { openApp } from '../../actions.ts';
	import { docs, folder, FOLDERS } from '../../fs.ts';
	import { wm } from '../../stores/windows.svelte.ts';
	import { useChrome } from '../../window/context.svelte.ts';
	import { apps, type AppId, type AppProps } from '../registry.ts';

	let { win }: AppProps = $props();
	const chrome = useChrome();

	type Line = { kind: 'in' | 'out' | 'ok' | 'err' | 'dim' | 'cmd'; text: string; prompt?: string };
	let lines = $state<Line[]>([
		{ kind: 'dim', text: `Last login: ${new Date().toDateString()} on ttys001` },
		{ kind: 'dim', text: "Type 'help' to see what you can do." }
	]);
	let cwd = $state('desktop');
	let input = $state('');
	let hist: string[] = [];
	let hi = -1;
	let busy = $state(false);
	let password = $state(false);
	let field = $state<HTMLInputElement>();
	let screen = $state<HTMLElement>();

	const tilde = (p: string) =>
		p === 'desktop'
			? '~'
			: '~/' +
				p
					.split('/')
					.map((_, i, a) => FOLDERS[a.slice(0, i + 1).join('/')]?.name ?? a[i])
					.join('/');
	const prompt = $derived(`${site.brand}@macbook ${tilde(cwd).split('/').pop()} %`);
	$effect(() => {
		chrome.title = `${site.brand} — zsh — ${tilde(cwd)}`;
		wm.setTitle(win.id, 'Terminal');
	});

	const COMMANDS = ['help', 'whoami', 'ls', 'cd', 'pwd', 'cat', 'open', 'projects', 'contact', 'experience', 'clear', 'history', 'echo', 'date', 'storeenv', 'sudo', 'exit'];
	const APP_NAMES = Object.values(apps)
		.filter((a) => a.launchpad)
		.map((a) => a.name.toLowerCase());

	const print = (text: string, kind: Line['kind'] = 'out') => lines.push({ kind, text });
	const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, '');

	function resolveDir(arg: string): string | null {
		if (!arg || arg === '~' || arg === '/') return 'desktop';
		let p = cwd;
		for (const seg of arg.replace(/^~\/?/, () => ((p = 'desktop'), '')).split('/').filter(Boolean)) {
			if (seg === '.') continue;
			if (seg === '..') {
				p = FOLDERS[p]?.parent ?? 'desktop';
				continue;
			}
			const hit = folder(p)?.items().find((i) => i.path && (norm(i.name) === norm(seg) || i.id === seg.toLowerCase()));
			if (!hit?.path) return null;
			p = hit.path;
		}
		return p;
	}

	async function typeLines(script: { kind: string; text: string; secret?: boolean }[]) {
		busy = true;
		for (const l of script) {
			const kind = (l.kind === 'cmd' ? 'cmd' : l.kind === 'ok' ? 'ok' : l.kind === 'dim' ? 'dim' : 'out') as Line['kind'];
			const line: Line = { kind, text: '' };
			lines.push(line);
			const ref = lines[lines.length - 1];
			const speed = l.kind === 'cmd' ? 32 : 6;
			for (let i = 1; i <= l.text.length; i++) {
				ref.text = l.text.slice(0, i);
				await scroll();
				await new Promise((r) => setTimeout(r, speed));
			}
			if (l.secret) {
				// The secret line flips to ciphertext (what the server sees) and back.
				await new Promise((r) => setTimeout(r, 380));
				ref.text = secretCipher;
				ref.kind = 'dim';
				await new Promise((r) => setTimeout(r, 900));
				ref.text = l.text;
				ref.kind = 'out';
			}
			await new Promise((r) => setTimeout(r, l.kind === 'cmd' ? 260 : 140));
		}
		busy = false;
		await scroll();
		field?.focus();
	}

	async function run(raw: string) {
		const cmdline = raw.trim();
		if (password) {
			password = false;
			lines.push({ kind: 'in', text: '', prompt: 'Password:' });
			await typeLines([
				{ kind: 'dim', text: 'Checking references…' },
				{ kind: 'ok', text: '✓ Access granted. Good taste detected.' },
				{ kind: 'out', text: `Opening Messages so you can say hi to ${site.brand}…` }
			]);
			setTimeout(() => openApp('messages'), 400);
			return;
		}
		lines.push({ kind: 'in', text: cmdline, prompt });
		if (!cmdline) return;
		hist.push(cmdline);
		hi = hist.length;
		const [cmd, ...args] = cmdline.split(/\s+/);
		const arg = args.join(' ');

		switch (cmd.toLowerCase()) {
			case 'help':
				[
					'help              this list',
					'whoami            who runs this machine',
					'ls [dir]          list a folder',
					'cd <dir>          change folder (.., ~)',
					'cat <file>        print a file (try: cat readme.txt)',
					'open <app>        open an app (finder, safari, notes, photos, storeenv…)',
					'projects          what I have built',
					'experience        where I have worked',
					'contact           how to reach me',
					'storeenv --demo   watch StoreEnv push, pull and run',
					'sudo hire-me      you know you want to',
					'clear · history · date · echo · exit'
				].forEach((l) => print(l));
				break;
			case 'whoami':
				print(`${site.brand} — ${site.role}, ${site.location}`);
				break;
			case 'pwd':
				print(`/Users/${site.brand}/${tilde(cwd).replace(/^~\/?/, '') || 'Desktop'}`);
				break;
			case 'ls': {
				const p = arg ? resolveDir(arg) : cwd;
				const f = p ? folder(p) : null;
				if (!f) print(`ls: ${arg}: No such file or directory`, 'err');
				else {
					const names = f.items().map((i) => (i.path ? `${i.name}/` : i.name));
					print(names.length ? names.join('    ') : '(empty)');
				}
				break;
			}
			case 'cd': {
				const p = resolveDir(arg);
				if (!p) print(`cd: no such file or directory: ${arg}`, 'err');
				else cwd = p;
				break;
			}
			case 'cat': {
				const file = folder(cwd)
					?.items()
					.find((i) => !i.path && norm(i.name) === norm(arg));
				const text = file?.text ?? docs[arg.toLowerCase()];
				if (!arg) print('usage: cat <file>', 'err');
				else if (text) text.split('\n').forEach((l) => print(l));
				else print(`cat: ${arg}: No such file or directory`, 'err');
				break;
			}
			case 'open': {
				const a = Object.values(apps).find((x) => x.launchpad && (x.name.toLowerCase() === arg.toLowerCase() || x.id === arg.toLowerCase()));
				const dirHit = !a && arg ? resolveDir(arg) : null;
				if (a) {
					print(`Opening ${a.name}…`, 'dim');
					openApp(a.id as AppId);
				} else if (dirHit) openApp('finder', { path: dirHit });
				else print(`open: unknown app '${arg}'. Try: ${APP_NAMES.join(', ')}`, 'err');
				break;
			}
			case 'projects':
				projects.forEach((p) => print(`• ${p.name.padEnd(12)} ${p.tagline.startsWith('TODO') ? '(details soon)' : p.tagline}`));
				break;
			case 'experience':
				experience.forEach((e) => print(`• ${e.role} — ${e.org}`));
				break;
			case 'contact':
				socials.forEach((s) => print(`${s.label.padEnd(10)} ${s.href.replace('mailto:', '')}`));
				print("Or run 'open messages'.", 'dim');
				break;
			case 'history':
				hist.forEach((h, i) => print(`${String(i + 1).padStart(4)}  ${h}`));
				break;
			case 'date':
				print(new Date().toString());
				break;
			case 'echo':
				print(arg);
				break;
			case 'clear':
				lines = [];
				break;
			case 'exit':
				wm.requestClose(win.id);
				break;
			case 'storeenv':
				if (args[0] === '--demo') await typeLines(demo);
				else print('usage: storeenv --demo   (the real CLI lives at github.com/nodviking/storeenv-cli)', 'dim');
				break;
			case 'sudo':
				if (args[0] === 'hire-me') {
					password = true;
					print(`[sudo] password for visitor:`, 'dim');
				} else print(`${cmd}: permission denied. Nice try.`, 'err');
				break;
			default:
				print(`zsh: command not found: ${cmd}`, 'err');
		}
		await scroll();
	}

	async function scroll() {
		await tick();
		if (screen) screen.scrollTop = screen.scrollHeight;
	}

	function complete() {
		const parts = input.split(/\s+/);
		const last = parts[parts.length - 1].toLowerCase();
		let pool: string[];
		if (parts.length === 1) pool = COMMANDS;
		else if (parts[0] === 'open') pool = APP_NAMES;
		else if (parts[0] === 'storeenv') pool = ['--demo'];
		else if (parts[0] === 'sudo') pool = ['hire-me'];
		else
			pool = (folder(cwd)?.items() ?? [])
				.filter((i) => (parts[0] === 'cd' ? !!i.path : true))
				.map((i) => i.name.replace(/\s+/g, '\\ ').replace(/\\ /g, ' '));
		const hits = pool.filter((p) => p.toLowerCase().startsWith(last));
		if (hits.length === 1) {
			parts[parts.length - 1] = hits[0] + (parts.length === 1 ? ' ' : '');
			input = parts.join(' ');
		} else if (hits.length > 1) {
			lines.push({ kind: 'in', text: input, prompt });
			print(hits.join('    '), 'dim');
			// Extend to the common prefix.
			let pre = hits[0];
			for (const h of hits) while (!h.toLowerCase().startsWith(pre.toLowerCase())) pre = pre.slice(0, -1);
			parts[parts.length - 1] = pre;
			input = parts.join(' ');
			scroll();
		}
	}

	function key(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			if (busy) return;
			const v = input;
			input = '';
			run(v);
		} else if (e.key === 'Tab') {
			e.preventDefault();
			complete();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (hist.length) input = hist[(hi = Math.max(0, hi - 1))];
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			hi = Math.min(hist.length, hi + 1);
			input = hist[hi] ?? '';
		} else if (e.key === 'l' && e.ctrlKey) {
			e.preventDefault();
			lines = [];
		}
	}

	$effect(() => {
		if (win.id === wm.focusedId) field?.focus({ preventScroll: true });
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="term app-body" bind:this={screen} onclick={() => window.getSelection()?.isCollapsed && field?.focus()}>
	<div role="log" aria-live="polite" aria-label="Terminal output">
		{#each lines as l, i (i)}
			<div class="ln {l.kind}">{#if l.prompt}<span class="p">{l.prompt}</span> {/if}{l.text}</div>
		{/each}
	</div>
	{#if !busy}
		<label class="ln in cur">
			<span class="p">{password ? 'Password:' : prompt}</span>
			<input
				bind:this={field}
				bind:value={input}
				type={password ? 'password' : 'text'}
				onkeydown={key}
				aria-label="Command"
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
			/>
		</label>
	{/if}
</div>

<style>
	.term {
		padding: 10px 14px 16px;
		background: #121316;
		color: #e8e8ea;
		font-family: var(--font-mono);
		font-size: 12.5px;
		line-height: 1.55;
		letter-spacing: 0;
		user-select: text;
		-webkit-user-select: text;
	}
	:global(html[data-appearance='light']) .term {
		background: #fbfbfc;
		color: #1d1d1f;
	}
	.ln {
		white-space: pre-wrap;
		word-break: break-word;
		min-height: 1.55em;
	}
	.p {
		color: #8ddb8c;
		font-weight: 600;
	}
	:global(html[data-appearance='light']) .p {
		color: #1f8a3b;
	}
	.cmd {
		color: inherit;
	}
	.ok {
		color: #8ddb8c;
	}
	.err {
		color: #ff7b72;
	}
	.dim {
		color: #8b8d94;
	}
	.cur {
		display: flex;
		gap: 0.6ch;
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: none;
		background: none;
		padding: 0;
		color: inherit;
		font: inherit;
		caret-color: #8ddb8c;
	}
</style>
