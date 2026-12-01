# Build prompt: nodviking.me as a macOS 27 "Golden Gate" desktop

> Paste everything below this line into your coding agent (Claude Code, Cursor, etc.) from the root of the `portfolio` repo.

---

You are rebuilding my portfolio (`nodviking.me`) as a **macOS desktop in the browser**. The visitor gets a boot screen, then a lock screen, then a working desktop with a menu bar, a Dock, folders, and draggable app windows. The reference is https://github.com/aakashsharma003/macOS-Portfolio (React + Zustand + UnoCSS, styled after macOS Tahoe 26 "Liquid Glass"). **Do not copy its code.** Match its concept and beat it in four places:

1. Smoother animations. Every motion uses spring physics and nothing snaps into place.
2. A real desktop with folders that open in Finder windows.
3. Real Apple typography everywhere, including the boot and lock screens.
4. The latest design: **macOS 27 Golden Gate**, which uses refined Liquid Glass. Compared with Tahoe 26 it has more even refraction, better contrast, unified toolbars, sidebars that run to the window edge, new window shapes, and an appearance slider that runs from ultra-clear to fully tinted.

## 0. Ground rules

- **Keep my stack.** Use SvelteKit 3, Svelte 5 runes, TypeScript, Tailwind v4, GSAP (already installed) and `@sveltejs/adapter-static`. Do not switch to React. State lives in Svelte rune stores (`src/lib/stores/*.svelte.ts`), which is the equivalent of Zustand.
- **Keep my content files.** Everything in `src/lib/data/*.ts` (`hero`, `about`, `storeenv`, `clients`, `lab`, `experience`, `stack`, `numbers`, `contact`, `faq`, `design`) stays the single source of truth. Apps and folders read from these files. Do not hard-code copy into components.
- **Retire the old brutalist look.** That means the paper `#F2EEE7`, the maroon accent, JetBrains Mono for UI text, and the ASCII hero. Move the old page to `/classic` so nothing is lost. Keep JetBrains Mono only for the Terminal app.
- Every page still prerenders. The desktop hydrates on the client. Crawlers and no-JS visitors get a readable fallback: the same content as semantic HTML inside `<noscript>`, or a visually hidden `<main>`.
- Use the GSAP plugins: `Draggable`, `InertiaPlugin`, `Flip`, `SplitText` and `CustomEase`. All of them are free since GSAP 3.13. Do not add Framer Motion.
- Respect `prefers-reduced-motion`. When it is on, replace springs with 150 ms opacity fades, skip the boot animation, and make wallpaper parallax static.

## 1. Typography: real Apple fonts

Use **San Francisco**, the actual system font.
- UI text: `font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro", system-ui, "Inter Variable", "Helvetica Neue", sans-serif;`
- Display text (lock-screen clock, window titles over 20 px, folder names in Finder headers): `"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif;`
- Rounded text (lock-screen date and widgets): `ui-rounded, "SF Pro Rounded", -apple-system, sans-serif;`
- Monospace (Terminal only): `ui-monospace, "SF Mono", "JetBrains Mono Variable", monospace;`
- On Apple devices this renders the real SF Pro. **Do not download and self-host SF Pro.** Apple's license forbids embedding it on the web. For Windows, Android and Linux, self-host **Inter Variable** (`@fontsource-variable/inter`) as the fallback, with `font-feature-settings: "cv11","ss01","ss03"` so it looks as close to SF as possible.
- Match Apple's optical tracking. Body text at 13 px gets `letter-spacing: -0.08px`, text at 17 px gets −0.43 px, display text over 28 px gets roughly −0.02em, and the lock-screen clock gets −0.035em. Turn on `-webkit-font-smoothing: antialiased`.
- **Lock-screen clock:** SF Pro Display, weight about 600, `font-size: clamp(96px, 14vw, 180px)`, tabular numerals (`font-variant-numeric: tabular-nums`). Give it a subtle Liquid Glass fill: a white gradient with 85 % opacity at the top, a 1 px inner highlight, and a faint backdrop refraction. When the minute changes, each digit rolls vertically with a spring.
- The boot screen, lock screen, menu bar and Dock tooltips must all use these stacks. **No other fonts anywhere.**

## 2. Flow: boot → lock → desktop

1. **Boot** (only on the first visit of a session; skip it if `sessionStorage.booted` is set). Show a black screen with a centered white Apple-style mark. Draw it as your own SVG shape, not Apple's logo file. Below it, a thin progress bar 200 px wide with a 4 px radius fills in about 1.6 s with an eased, slightly irregular rhythm. Then cross-fade to the lock screen. Reuse the existing `preloader.ts` lines as hidden screen-reader status text.
2. **Lock screen.** Show the blurred wallpaper with the big clock and the date ("Tuesday 1 December") in the top third. At the bottom, show a round avatar, the name "nodviking", and a glass pill that says "Click or press any key to unlock". Unlock on click or any key. Animate the unlock in this order: the blur clears (`backdrop-filter` from 40 px to 0 over 500 ms), the clock floats up and fades out, the menu bar drops in from y −24, the Dock springs up from y +80 with a slight overshoot, and the desktop icons fade in with a 30 ms stagger.
3. **Desktop**, described below. The Apple-menu items "Lock Screen" (⌃⌘Q) and "Sleep" return here with the reverse animation. "Sleep" fades to black, and the next click wakes the screen to the lock screen.

## 3. Desktop shell

- **Wallpaper.** Use a macOS-27-style abstract gradient wallpaper, generated as an SVG or shader and *not* Apple's wallpaper image. Make light and dark versions, switched by `prefers-color-scheme` and by a toggle in Control Center. Add a very slow parallax of ±8 px that follows the pointer.
- **Menu bar** (28 px high, Liquid Glass). On the left: the Apple mark, the bold name of the active app, then File, Edit, View, Go, Window and Help, each with working dropdown menus. On the right: Wi-Fi, battery, a Control Center icon, a Spotlight icon, and the clock ("Tue 1 Dec 22:22"). Dropdowns open with a 120 ms scale from 0.96 plus a fade. Hovering across items while one menu is open switches menus instantly, the way the real Mac does it.
- **Control Center.** Include a Liquid Glass **appearance slider** (Clear ↔ Tinted, the macOS 27 feature) that drives a CSS variable `--glass-tint: 0..1` used by every glass surface. Also include tiles for Dark mode, Wallpaper picker (3 options), Sound for UI clicks (off by default), and Focus.
- **Spotlight** (⌘Space or ⌘K). A centered glass search field searches apps, folders, projects, clients and FAQ entries. Arrow keys and Enter work. Use simple fuzzy matching with no extra library.

## 4. Liquid Glass material (one reusable utility)

Create `.glass` and `<Glass>`:
- `background: color-mix(in oklab, var(--glass-base) calc(var(--glass-tint) * 70%), transparent)`
- `backdrop-filter: blur(24px) saturate(180%)`
- Two borders: a 1 px outer line at `rgba(255,255,255,.18)` and a 1 px inner top highlight done with an inset box-shadow.
- A specular sheen: a radial gradient that follows the pointer at 6 % opacity.
- **Refraction** on the Dock and menu bar only: an SVG `feDisplacementMap` filter at low scale (≤ 6) in Chromium, with a fallback to plain blur in Safari and Firefox. Feature-detect it and don't let it cause jank.
- Corner radii: 26 px on windows (the new macOS 27 shape, with continuous squircle corners via an SVG mask or `corner-shape: squircle` where supported), 22 px on the Dock, 12 px on menus.

## 5. Dock

Order, left to right: **Finder · Launchpad · Safari (Projects) · Messages (Contact) · Notes (About) · Photos (Design work) · Terminal · │ · StoreEnv · Icurus · │ · Résumé · Trash**

- **StoreEnv icon:** the source is `static/dock/storeenv-src.png` (1254×1254, RGB, no transparency). Generate `static/dock/storeenv.png` at 256×256 inside a macOS squircle icon shape, with a light glass rim and a soft inner shadow, using the existing `sharp` dependency in `scripts/brand-assets.mjs`. Clicking it opens the **StoreEnv app window** (content from `storeenv.ts`: the six feature panels and the terminal demo script, which plays inside it).
- **Icurus icon:** the source is `static/dock/icurus-src.png` (512×512, RGBA). Apply the same squircle treatment and output `static/dock/icurus.png`. Clicking it opens an **Icurus app window** with a short case study. Add an `icurus.ts` data file shaped like `storeenv.ts` and leave `TODO:` markers for copy I'll fill in.
- All Dock icons are custom-drawn originals in the macOS 27 style (rounded square, layered glass). Do not use Apple's real app icons or other brands' logos. Use generic glyphs for Finder, Safari and so on.
- **Magnification** must be smoother than the reference. Use a cosine falloff over ±2 neighbours, with a peak scale of 1.6, driven by `gsap.quickTo` (duration 0.25, `power3.out`) on pointer move. Icons grow from the bottom edge and the Dock widens smoothly. Show a tooltip above the hovered icon in a glass pill.
- **Launch.** The icon bounces twice (a real arc with squash on landing) while the window opens. An open app gets a 4 px dot under its icon.
- **Minimize** uses a genie effect. Animate a CSS `clip-path` together with a `scaleY` and skew warp toward the Dock icon slot over 450 ms. An approximation is fine, but it must read as a genie and not as a plain scale. Restore plays it in reverse.

## 6. Windows

- One `WindowManager` store tracks `{id, app, x, y, w, h, z, state: 'normal'|'min'|'max'|'closing'}`. Window positions are saved to `localStorage`.
- Use GSAP `Draggable` with `InertiaPlugin`, so a flung window glides and settles. Keep windows inside the viewport and below the menu bar. Resize from all edges and corners.
- **Open** animates from the source rect, whether that is the Dock icon or a folder icon. Use `Flip` or a manual FLIP to go from scale 0.2 and opacity 0 at the icon to full size with a spring (`CustomEase` approximating stiffness 260, damping 24). **Close** scales to 0.92 and fades in 180 ms. **Maximize** (the green button or a double-click on the title bar) springs to fill the screen between the menu bar and the Dock.
- Traffic lights show their glyphs (× – ⤢) when the group is hovered and turn grey when the window loses focus. An unfocused window's glass gets 10 % more tint and a softer shadow.
- The window that has focus sits on top and its title becomes the menu bar's app name. ⌘W closes the window, ⌘M minimizes it, and ⌘` cycles between windows.
- **Unified toolbar** (macOS 27): the title, toolbar buttons and search share one glass bar. Sidebars run edge to edge.

## 7. Desktop folders (top-right grid, like the real Mac)

Icons snap to an 88 px grid with labels under them. A label gets a rounded selection pill when you click the icon. Drag-select with a rubber-band rectangle. Icons can be dragged and snap with a spring, and their positions persist. Double-click or Enter opens the item. A right-click shows a context menu with Open, Get Info, Sort By and Change Wallpaper.

Desktop items:
| Icon | Name | Opens |
|---|---|---|
| Folder (custom glyph) | **Projects** | Finder → one subfolder per project: StoreEnv, Icurus, Codochamp, Trinetra, plus items from `lab.ts` |
| Folder | **Client Work** | Finder grid of `clients.ts`. Each one opens a Safari-style window with the case study (reuse `/work/[slug]` content and the `static/work/` screenshots) |
| Folder | **Design** | Photos-style grid of `static/design/*.webp` logos with a Quick Look (space bar) preview |
| Folder | **Experience** | Finder list view of `experience.ts` with Kind, Date and Company columns |
| Folder | **Stack** | Finder icon view of `stack.ts` |
| Text file | **Read me.txt** | TextEdit window that types out a short intro from `hero.ts` and `about.ts` |
| PDF | **Résumé.pdf** | Preview window (`TODO:` the PDF path) with a download button |
| Contact card | **Contact.vcf** | Contacts-style window built from `contact.ts` |

**Finder app:** a sidebar with Favorites (Desktop, Projects, Client Work, Design, Downloads) and Tags. Icon, list and gallery views. Back and forward buttons. A path bar. Opening a folder from inside Finder navigates in place, with a 200 ms slide-and-fade.

## 8. Other apps

- **Terminal:** a real prompt (`nodviking@macbook ~ %`) with commands `help`, `whoami`, `ls`, `cd`, `cat`, `open <app>`, `projects`, `contact`, `clear`, `storeenv --demo` (plays the `storeenv.ts` script) and `sudo hire-me`. Include history (↑/↓) and Tab completion.
- **Notes (About):** a sidebar of notes built from `about.ts` and `faq.ts`.
- **Messages (Contact):** a chat UI with a composer. It sends via a `mailto:` fallback, or Formspree if `contact.ts` has an endpoint.
- **Photos:** the design work and specimen cards.
- **Launchpad:** a full-screen glass grid of every app. It opens with a zoom-out of the desktop and the icons spring in on a stagger.

## 9. Animation spec (the "more better" part)

- Every interactive transition is a spring or `power3/expo.out`. Never use linear easing. Durations: hovers 120–180 ms, menus 150 ms, windows 350–450 ms, scene changes 500–700 ms.
- Only `transform`, `opacity` and `filter` animate. Add `will-change` while an animation runs and remove it afterwards. Hold 60 fps on a mid-range laptop with 5 windows open. Profile it and fix anything that drops frames.
- Micro-interactions: a 0.97 press scale on buttons, folders that "spring open" when hovered during a drag (a 600 ms timer, then the folder pulses), selection pills that fade in, and a Trash icon that fills when something is dropped on it.
- Mobile (< 768 px): switch to an **iOS-style** home screen with the same apps as icons, a Dock that holds 4 apps, and apps that open full-screen with a zoom from the icon. Dragging windows is disabled there.

## 10. Structure

```
src/lib/os/
  stores/   windows.svelte.ts  desktop.svelte.ts  system.svelte.ts (theme, glassTint, booted, locked)
  shell/    Boot.svelte  Lock.svelte  MenuBar.svelte  Dock.svelte  Desktop.svelte  ControlCenter.svelte  Spotlight.svelte  ContextMenu.svelte
  window/   Window.svelte  TrafficLights.svelte  Toolbar.svelte
  apps/     Finder/ Terminal/ Notes/ Messages/ Photos/ Safari/ StoreEnv/ Icurus/ TextEdit/ Preview/ Launchpad/
  motion/   springs.ts  genie.ts  dockMagnify.ts
  ui/       Glass.svelte  Icon.svelte  icons/ (original SVG app icons)
src/lib/data/ (existing) + icurus.ts + desktop.ts (desktop items & positions)
```

## 11. Done means

- `npm run check` passes with zero errors, and `npm run build` produces a static site.
- Lighthouse on desktop: Performance ≥ 90, Accessibility ≥ 95. All windows, menus and the Dock work by keyboard alone, with visible focus rings and ARIA roles (`menubar`, `menu`, `dialog`, `toolbar`).
- Run Playwright screenshots via `scripts/shots.mjs` for the boot, lock, desktop, three open windows, Launchpad, Spotlight and the mobile home screen, in both light and dark mode. Check each one against this spec and fix any differences before you finish.
- Update the README with the new structure and how to add a desktop folder or app.
