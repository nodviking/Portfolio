# nodviking — portfolio

Personal portfolio of **nodviking**, live at **https://nodviking.me**. The site is a macOS 27 "Golden Gate" desktop
in the browser: a boot screen, a lock screen, then a working desktop with a menu bar, a Dock, folders and draggable
app windows in Liquid Glass. Phones get an iOS-style home screen. The original brutalist site lives on at
[`/classic`](https://nodviking.me/classic).

## Stack

- **SvelteKit 3 + Svelte 5 runes**, TypeScript, Vite, `@sveltejs/adapter-static`. Every page is prerendered.
  The desktop is client-only; the prerendered `/` carries the same content as plain semantic HTML for crawlers
  and no-JS visitors (`src/lib/os/Fallback.svelte`).
- **Tailwind CSS v4** (preflight + opt-in utilities; see the `source(none)` note in `src/lib/os/os.css`).
- **GSAP** with Draggable, InertiaPlugin, Flip, SplitText and CustomEase. Every motion is a spring
  (`src/lib/os/motion/springs.ts`) or `power3/expo.out`. No Framer Motion.
- **Fonts:** San Francisco from the visitor's Apple device (never self-hosted, per Apple's licence), **Inter
  Variable** as the self-hosted fallback elsewhere, **JetBrains Mono** only inside Terminal.
- Respects `prefers-reduced-motion`: no boot animation, springs become 150 ms fades, static wallpaper, no Dock
  magnification.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
npm run check      # svelte-check (types + a11y)
npm run build && npm run preview
```

## Structure

```
src/lib/data/            content: the single source of truth (see below)
src/lib/os/
  OS.svelte              root: boot → lock → desktop, overlays, keyboard shortcuts
  os.css                 tokens, fonts, Liquid Glass (.glass), app building blocks (.sb-item, .tool …)
  fs.ts                  virtual filesystem built from src/lib/data (Finder, Terminal, Spotlight)
  actions.ts             openApp / openPath / openTarget
  Fallback.svelte        no-JS / crawler version of the page
  stores/                windows.svelte.ts (window manager), desktop.svelte.ts (icons), system.svelte.ts
                         (phase, appearance, glass tint, wallpaper, sound, overlays)
  shell/                 Boot, Lock, MenuBar (+ menus.ts), Dock, Desktop, ControlCenter, Spotlight (+ search.ts),
                         ContextMenu, MenuList, Wallpaper, MobileHome
  window/                Window (drag, resize, zoom, genie), Toolbar (unified toolbar), TrafficLights,
                         MobileWindow, context.svelte.ts (apps hand their toolbar/sidebar to the window chrome)
  apps/                  registry.ts + Finder, Safari, Messages, Notes, Photos, Terminal, StoreEnv, Icurus,
                         TextEdit, Preview, Contacts, About, Info, Launchpad
  motion/                springs.ts, genie.ts, dockMagnify.ts
  ui/                    Glass, Mark, Sym (small glyphs), QuickLook, sheen.ts, sound.ts, icons/ (original SVG icons)
src/routes/(os)/         the desktop at /
src/routes/(classic)/    the original site at /classic and the case studies at /work/[slug]
```

## Edit content (no component changes needed)

| File | What |
| --- | --- |
| `site.ts` | brand, email, links, `SITE_URL` |
| `hero.ts` · `about.ts` | intro line, bio, Developer / Designer cards (Read me.txt, Notes, Photos → Specimens) |
| `desktop.ts` | desktop icons, their grid cells and what they open; Read me text; résumé PDF path; shortcuts help |
| `storeenv.ts` | StoreEnv app: features and the terminal demo script |
| `icurus.ts` | Icurus app case study |
| `projects.ts` | Projects folder (StoreEnv, Icurus, lab.ts items, placeholders) |
| `clients.ts` | Client Work folder + Safari case studies (screenshots in `static/work/`) |
| `design.ts` | Design folder / Photos (images in `static/design/`) |
| `experience.ts` · `stack.ts` · `faq.ts` · `contact.ts` | Experience list, Stack folders, FAQ notes, Messages settings |

Search for `TODO:` to find content that still needs real values. Lines that start with `TODO` are hidden in the UI.

### Add a desktop folder

1. Add a folder to `FOLDERS` in `src/lib/os/fs.ts`, e.g.
   `talks: { name: 'Talks', icon: 'folder', parent: 'desktop', items: () => talks.map(…) }`.
   Each item is either a subfolder (`path`) or something to open (`open: { app, props }` or `open: { href }`).
2. Add an icon to `desktopItems` in `src/lib/data/desktop.ts`:
   `{ id: 'talks', name: 'Talks', icon: 'folder', kind: 'Folder', opens: { app: 'finder', props: { path: 'talks' } }, col: 1, row: 3 }`.
3. Optional: list it in Finder's sidebar (`favorites` in `apps/Finder/Finder.svelte`) and the Go menu (`shell/menus.ts`).

### Add an app

1. Create `src/lib/os/apps/MyApp/MyApp.svelte`. It receives `{ win, props }` (`AppProps`). To use the unified
   toolbar or an edge-to-edge sidebar, define `{#snippet toolbar()}` / `{#snippet sidebar()}` and hand them over:
   `const chrome = useChrome(); chrome.toolbar = toolbar; chrome.sidebar = sidebar;`.
2. Register it in `src/lib/os/apps/registry.ts` (name, icon, default size, `load: () => import(…)`,
   `launchpad: true` to show it in Launchpad and on the phone home screen).
3. Draw an icon in `src/lib/os/ui/icons/AppIcon.svelte` (+ its name in `names.ts`), or drop a 256 px PNG in
   `static/dock/` and treat it like `storeenv`.
4. Pin it in the Dock via `pinned` in `shell/Dock.svelte`, and/or open it from anywhere with `openApp('myapp')`.

## Scripts

- `node scripts/brand-assets.mjs` — OG image, favicons and the squircle Dock icons (`--dock` for icons only:
  `static/dock/storeenv.png`, `static/dock/icurus.png` from the `*-src.png` sources).
- `node scripts/shots.mjs [url] [outDir]` — Playwright QA of the desktop: boot, lock, desktop, three windows, Dock
  magnification, Spotlight, Launchpad, Control Center, menus, Safari, Terminal, genie and the phone home screen,
  in dark and light, plus a frame-rate figure while dragging with 6 windows open.
- `node scripts/shots-classic.mjs` / `shots-extra.mjs` — QA for the classic site.
- `node scripts/capture-work.mjs` — screenshots each client site into `static/work/`.

## Deploy (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml`: `npm ci` → `npm run check` → `npm run build` → deploy
`build/` to GitHub Pages. The custom domain comes from `static/CNAME` (`nodviking.me`); `SITE_URL` in
`src/lib/data/site.ts` must match it.
