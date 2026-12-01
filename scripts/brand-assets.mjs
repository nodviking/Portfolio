// Generates static/og.png (1200×630), static/favicon-32.png and static/apple-touch-icon.png from HTML,
// using the same self-hosted JetBrains Mono as the site, plus the squircle Dock icons in static/dock/.
// Run: node scripts/brand-assets.mjs          (everything)
//      node scripts/brand-assets.mjs --dock   (Dock icons only)
import { chromium } from 'playwright';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFile } from 'node:fs/promises';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// ---------- Dock icons: macOS squircle, light glass rim, soft inner shadow ----------
const ICON = 256;

/** Superellipse (n = 5) path close to Apple's continuous-corner icon shape. */
function squirclePath(size, inset = 0) {
	const n = 5;
	const r = size / 2 - inset;
	const c = size / 2;
	const pts = [];
	for (let i = 0; i < 360; i++) {
		const t = (i / 360) * Math.PI * 2;
		const ct = Math.cos(t);
		const st = Math.sin(t);
		const x = c + r * Math.sign(ct) * Math.abs(ct) ** (2 / n);
		const y = c + r * Math.sign(st) * Math.abs(st) ** (2 / n);
		pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
	}
	return `M${pts.join('L')}Z`;
}

async function dockIcon(src, out, { zoom = 1, bg = null } = {}) {
	const shape = squirclePath(ICON);
	const inner = Math.round(ICON * zoom);
	// Zoom > 1 crops into the artwork so it fills the squircle edge to edge.
	const off = Math.round((inner - ICON) / 2);
	const artBuf = await sharp(path.join(root, 'static/dock', src))
		.resize(inner, inner, { fit: 'cover' })
		.extract({ left: off, top: off, width: ICON, height: ICON })
		.png()
		.toBuffer();
	const base = sharp({ create: { width: ICON, height: ICON, channels: 4, background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } } });
	const filled = await base.composite([{ input: artBuf }]).png().toBuffer();

	const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ICON}" height="${ICON}"><path d="${shape}" fill="#fff"/></svg>`);
	// Glass rim: bright at the top, fading out; inner shadow along the bottom edge.
	const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ICON}" height="${ICON}">
	<defs>
		<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fff" stop-opacity=".75"/>
			<stop offset=".45" stop-color="#fff" stop-opacity=".18"/>
			<stop offset="1" stop-color="#fff" stop-opacity=".35"/>
		</linearGradient>
		<radialGradient id="shade" cx=".5" cy="1.05" r=".75">
			<stop offset=".55" stop-color="#000" stop-opacity="0"/>
			<stop offset="1" stop-color="#000" stop-opacity=".22"/>
		</radialGradient>
		<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fff" stop-opacity=".22"/>
			<stop offset=".5" stop-color="#fff" stop-opacity="0"/>
		</linearGradient>
		<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter>
	</defs>
	<path d="${shape}" fill="url(#sheen)"/>
	<path d="${squirclePath(ICON, -6)}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="18" filter="url(#soft)"/>
	<path d="${shape}" fill="url(#shade)"/>
	<path d="${squirclePath(ICON, 1.5)}" fill="none" stroke="url(#rim)" stroke-width="3"/>
</svg>`);

	await sharp(filled)
		.composite([
			{ input: overlay, blend: 'over' },
			{ input: mask, blend: 'dest-in' }
		])
		.png({ compressionLevel: 9 })
		.toFile(path.join(root, 'static/dock', out));
	console.log(`wrote static/dock/${out}`);
}

await dockIcon('storeenv-src.png', 'storeenv.png', { zoom: 1.12 });
await dockIcon('icurus-src.png', 'icurus.png', { zoom: 1.08, bg: { r: 236, g: 236, b: 238, alpha: 1 } });
if (process.argv.includes('--dock')) process.exit(0);
const font = path.join(
	root,
	'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'
);

// Embedded as a data URL: pages created with setContent can't load file:// fonts.
const fontData = (await readFile(font)).toString('base64');
const css = `
@font-face { font-family: JBM; src: url(data:font/woff2;base64,${fontData}) format('woff2'); font-weight: 100 800; }
* { margin: 0; box-sizing: border-box; }
html, body { background: #0e0e0e; color: #ededf0; font-family: JBM, monospace; }
.box { position: relative; display: inline-block; padding: 0 0.06em 0 0.05em; background: #6b0f1f; color: #ffffff; }
.wm { font-weight: 800; letter-spacing: -0.06em; line-height: 0.9; color: #ae2e44; white-space: nowrap; }
`;

const og = `<!doctype html><html><head><style>${css}
body { width: 1200px; height: 630px; padding: 56px 64px; display: flex; flex-direction: column;
  background-image: radial-gradient(circle, rgba(237,237,240,.06) 1.2px, transparent 1.6px); background-size: 28px 28px; }
.top { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; letter-spacing: .12em; color: #8a8f98; }
.top b { color: #cc5b6b; }
.tag { align-self: flex-start; margin-top: 40px; border: 1px solid rgba(237,237,240,.22); padding: 8px 14px; font-size: 16px;
  font-weight: 700; letter-spacing: .14em; display: flex; gap: 12px; align-items: center; }
.tag i { width: 10px; height: 10px; background: #cc5b6b; display: block; }
.wm { margin-top: auto; font-size: 196px; }
.rule { height: 1px; background: #2a2a2a; margin-top: 30px; }
.foot { margin-top: 18px; font-size: 18px; color: #8a8f98; display: flex; justify-content: space-between; }
.foot span:first-child { color: #ededf0; }
</style></head><body>
<div class="top"><span><b>[01]</b> / INDEX.HTML</span><span>LAT 28.61°N / LON 77.20°E</span></div>
<div class="tag"><i></i>DEVELOPER × DESIGNER · DELHI</div>
<div class="wm">NOD<span class="box" style="margin-left:.14em">VIKING</span></div>
<div class="rule"></div>
<div class="foot"><span>I design brands and build the products behind them.</span><span>nodviking</span></div>
</body></html>`;

const icon = (size) => `<!doctype html><html><head><style>${css}
body { width: ${size}px; height: ${size}px; display: grid; place-items: center; }
.box { font-size: ${Math.round(size * 0.58)}px; font-weight: 800; letter-spacing: -0.06em; line-height: 1; padding: ${Math.round(
	size * 0.08
)}px ${Math.round(size * 0.08)}px ${Math.round(size * 0.05)}px; }
</style></head><body><span class="box">NV</span></body></html>`;

const browser = await chromium.launch();
async function render(html, w, h, file) {
	const page = await browser.newPage({ viewport: { width: w, height: h } });
	await page.setContent(html);
	await page.evaluate(() => document.fonts.ready);
	await page.waitForTimeout(150);
	await page.screenshot({ path: path.join(root, 'static', file) });
	await page.close();
}
await render(og, 1200, 630, 'og.png');
await render(icon(32), 32, 32, 'favicon-32.png');
await render(icon(180), 180, 180, 'apple-touch-icon.png');
await browser.close();
console.log('wrote static/og.png, static/favicon-32.png, static/apple-touch-icon.png');
