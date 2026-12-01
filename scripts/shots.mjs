// Visual QA for the macOS desktop: node scripts/shots.mjs [baseUrl] [outDir]
// Captures boot, lock, desktop, three open windows, Launchpad, Spotlight and the mobile home screen, in dark and
// light. Also reports console errors and a rough frame-rate figure while dragging a window with 5 windows open.
// (The old section-by-section script for /classic is scripts/shots-classic.mjs.)
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = process.argv[3] ?? 'shots';
await mkdir(out, { recursive: true });

// GPU flags so backdrop blur is composited the way a real browser does it (headless defaults to software).
const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal', '--enable-gpu-rasterization'] });
const errors = [];
const watch = (page, tag) => {
	page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
	page.on('console', (m) => m.type() === 'error' && errors.push(`${tag}: ${m.text()}`));
};
const wait = (page, ms) => page.waitForTimeout(ms);

async function desktopRun(scheme) {
	const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
	const page = await ctx.newPage();
	watch(page, `desktop-${scheme}`);
	const shot = (name) => page.screenshot({ path: `${out}/${scheme}-${name}.png` });

	// Boot (first visit in this session).
	await page.goto(base, { waitUntil: 'domcontentloaded' });
	await page.waitForSelector('.boot');
	await wait(page, 900);
	await shot('01-boot');
	// Lock.
	await page.waitForSelector('.lock');
	await wait(page, 1600);
	await shot('02-lock');
	// Unlock → desktop.
	await page.keyboard.press('Enter');
	await wait(page, 1500);
	await shot('03-desktop');

	// Three windows: Projects folder (Finder), StoreEnv, Notes.
	await page.dblclick('[aria-label^="Projects"]');
	await wait(page, 700);
	await page.click('[data-dock-app="storeenv"] button');
	await wait(page, 800);
	await page.click('[data-dock-app="notes"] button');
	await wait(page, 900);
	await page.mouse.move(720, 450);
	await shot('04-three-windows');

	// Dock magnification.
	const dockBtn = page.locator('[data-dock-app="messages"] button');
	const b = await dockBtn.boundingBox();
	await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
	await wait(page, 500);
	await shot('05-dock-magnify');
	await page.mouse.move(720, 300);

	// Spotlight.
	await page.keyboard.press('Meta+k');
	await wait(page, 300);
	await page.keyboard.type('store');
	await wait(page, 300);
	await shot('06-spotlight');
	await page.keyboard.press('Escape');
	await wait(page, 300);

	// Launchpad.
	await page.click('[aria-label="Launchpad"]');
	await wait(page, 900);
	await shot('07-launchpad');
	await page.keyboard.press('Escape');
	await wait(page, 500);

	// Control Center + menu.
	await page.click('button[aria-label="Control Center"]');
	await wait(page, 400);
	await shot('08-control-center');
	await page.keyboard.press('Escape');
	await page.click('.menubar button:has-text("Go")');
	await wait(page, 250);
	await shot('09-menu');
	await page.keyboard.press('Escape');

	// Safari case study + Terminal.
	await page.dblclick('[aria-label^="Client Work"]');
	await wait(page, 700);
	await page.dblclick('[data-id="nante-patisserie"]');
	await wait(page, 1200);
	await shot('10-safari');
	await page.click('[data-dock-app="terminal"] button');
	await wait(page, 700);
	await page.keyboard.type('help');
	await page.keyboard.press('Enter');
	await wait(page, 300);
	await shot('11-terminal');

	// Rough frame rate while dragging the focused window with 5+ windows open.
	if (scheme === 'dark') {
		const bar = await page.locator('.win-pos').last().locator('.toolbar').boundingBox();
		await page.evaluate(() => {
			window.__frames = [];
			const loop = (t) => {
				window.__frames.push(t);
				if (window.__frames.length < 400) requestAnimationFrame(loop);
			};
			requestAnimationFrame(loop);
		});
		await page.mouse.move(bar.x + 200, bar.y + 20);
		await page.mouse.down();
		for (let i = 0; i < 60; i++) await page.mouse.move(bar.x + 200 + Math.sin(i / 6) * 220, bar.y + 20 + i * 2);
		await page.mouse.up();
		await wait(page, 600);
		const fps = await page.evaluate(() => {
			const f = window.__frames;
			const d = f.slice(1).map((t, i) => t - f[i]);
			const avg = d.reduce((a, b) => a + b, 0) / d.length;
			const slow = d.filter((x) => x > 20).length;
			return { fps: Math.round(1000 / avg), long: slow, n: d.length };
		});
		console.log(`drag with ${await page.locator('.win-pos').count()} windows: ~${fps.fps} fps, ${fps.long}/${fps.n} frames over 20 ms (headless Chromium with GPU flags)`);
	}

	// Minimize (genie) mid-flight and after.
	await page.keyboard.press('Alt+m');
	await wait(page, 220);
	await shot('12-genie');
	await wait(page, 600);
	await ctx.close();
}

async function mobileRun(scheme) {
	const ctx = await browser.newContext({
		viewport: { width: 390, height: 844 },
		deviceScaleFactor: 2,
		isMobile: true,
		hasTouch: true,
		colorScheme: scheme
	});
	await ctx.addInitScript(() => sessionStorage.setItem('booted', '1'));
	const page = await ctx.newPage();
	watch(page, `mobile-${scheme}`);
	await page.goto(base, { waitUntil: 'networkidle' });
	await wait(page, 1200);
	await page.screenshot({ path: `${out}/${scheme}-20-mobile-lock.png` });
	await page.tap('.lock');
	await wait(page, 1500);
	await page.screenshot({ path: `${out}/${scheme}-21-mobile-home.png` });
	await page.tap('.mdock button[aria-label="Safari"]');
	await wait(page, 1200);
	await page.screenshot({ path: `${out}/${scheme}-22-mobile-app.png` });
	await ctx.close();
}

for (const scheme of ['dark', 'light']) {
	await desktopRun(scheme);
	await mobileRun(scheme);
}
await browser.close();
console.log(errors.length ? `Console/page issues:\n${[...new Set(errors)].join('\n')}` : 'No console/page errors.');
