/**
 * System state: boot/lock phase, appearance, Liquid Glass tint, wallpaper, sound, focus, and the overlays
 * (Control Center, Spotlight, Launchpad). Preferences persist in localStorage; `booted` in sessionStorage.
 */
export type Phase = 'boot' | 'lock' | 'desktop' | 'sleep';
export type Appearance = 'light' | 'dark';
export type WallpaperId = 'portrait' | 'golden-gate' | 'bay' | 'fog';

export const wallpapers: { id: WallpaperId; name: string }[] = [
	{ id: 'portrait', name: 'Portrait' },
	{ id: 'golden-gate', name: 'Golden Gate' },
	{ id: 'bay', name: 'Bay' },
	{ id: 'fog', name: 'Fog' }
];

const K = { appearance: 'nv-os-appearance', tint: 'nv-os-tint', wallpaper: 'nv-os-wallpaper', sound: 'nv-os-sound', booted: 'booted' };

const read = (k: string, session = false) => {
	try {
		return (session ? sessionStorage : localStorage).getItem(k);
	} catch {
		return null;
	}
};
const write = (k: string, v: string, session = false) => {
	try {
		(session ? sessionStorage : localStorage).setItem(k, v);
	} catch {
		/* storage blocked: setting lasts for this visit */
	}
};

class SystemState {
	phase = $state<Phase>('boot');
	appearance = $state<Appearance>('dark');
	/** True while appearance follows the OS (no manual choice stored). */
	followOS = $state(true);
	/** Liquid Glass: 0 = ultra clear, 1 = fully tinted. */
	glassTint = $state(0.45);
	wallpaper = $state<WallpaperId>('portrait');
	sound = $state(false);
	focus = $state(false);
	reduced = $state(false);
	mobile = $state(false);
	now = $state(new Date());

	controlCenter = $state(false);
	spotlight = $state(false);
	launchpad = $state(false);
	trashFull = $state(false);
	/** Set by the unlock / lock animations so the shell can stage its entrance. */
	unlockedOnce = $state(false);

	init(): () => void {
		const root = document.documentElement;
		this.appearance = root.dataset.appearance === 'light' ? 'light' : 'dark';
		const storedA = read(K.appearance);
		this.followOS = storedA !== 'light' && storedA !== 'dark';
		const t = Number(read(K.tint));
		if (read(K.tint) !== null && Number.isFinite(t)) this.glassTint = Math.min(1, Math.max(0, t));
		const w = read(K.wallpaper) as WallpaperId | null;
		if (w && wallpapers.some((x) => x.id === w)) this.wallpaper = w;
		this.sound = read(K.sound) === '1';

		const rm = matchMedia('(prefers-reduced-motion: reduce)');
		const mq = matchMedia('(max-width: 767px)');
		const cs = matchMedia('(prefers-color-scheme: light)');
		this.reduced = rm.matches;
		this.mobile = mq.matches;
		this.phase = read(K.booted, true) || this.reduced ? 'lock' : 'boot';

		const onRm = () => (this.reduced = rm.matches);
		const onMq = () => (this.mobile = mq.matches);
		const onCs = () => {
			if (this.followOS) this.applyAppearance(cs.matches ? 'light' : 'dark');
		};
		rm.addEventListener('change', onRm);
		mq.addEventListener('change', onMq);
		cs.addEventListener('change', onCs);

		// Clock: tick on the second boundary so minute rollovers land on time.
		let timer = 0;
		const tick = () => {
			this.now = new Date();
			timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
		};
		tick();

		return () => {
			rm.removeEventListener('change', onRm);
			mq.removeEventListener('change', onMq);
			cs.removeEventListener('change', onCs);
			clearTimeout(timer);
		};
	}

	private applyAppearance(a: Appearance) {
		this.appearance = a;
		document.documentElement.dataset.appearance = a;
		document.querySelector('meta[name="theme-color"]')?.setAttribute('content', a === 'light' ? '#e9e4f2' : '#0b0b12');
	}

	setAppearance(a: Appearance) {
		this.followOS = false;
		this.applyAppearance(a);
		write(K.appearance, a);
	}
	toggleAppearance() {
		this.setAppearance(this.appearance === 'dark' ? 'light' : 'dark');
	}
	setTint(t: number) {
		this.glassTint = Math.min(1, Math.max(0, t));
		write(K.tint, this.glassTint.toFixed(2));
	}
	setWallpaper(w: WallpaperId) {
		this.wallpaper = w;
		write(K.wallpaper, w);
	}
	nextWallpaper() {
		const i = wallpapers.findIndex((x) => x.id === this.wallpaper);
		this.setWallpaper(wallpapers[(i + 1) % wallpapers.length].id);
	}
	setSound(on: boolean) {
		this.sound = on;
		write(K.sound, on ? '1' : '0');
	}

	booted() {
		write(K.booted, '1', true);
		if (this.phase === 'boot') this.phase = 'lock';
	}
	unlock() {
		this.phase = 'desktop';
		this.unlockedOnce = true;
	}
	lock() {
		this.closeOverlays();
		this.phase = 'lock';
	}
	sleep() {
		this.closeOverlays();
		this.phase = 'sleep';
	}
	restart() {
		try {
			sessionStorage.removeItem(K.booted);
		} catch {
			/* ignore */
		}
		location.reload();
	}
	closeOverlays() {
		this.controlCenter = false;
		this.spotlight = false;
		this.launchpad = false;
	}
}

export const system = new SystemState();
