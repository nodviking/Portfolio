/** Optional UI click sound (Control Center → Sound). Synthesised with WebAudio: no audio files. */
import { system } from '../stores/system.svelte.ts';

let ctx: AudioContext | null = null;

export function click(kind: 'tap' | 'open' | 'close' = 'tap') {
	if (!system.sound || typeof window === 'undefined') return;
	try {
		ctx ??= new AudioContext();
		const t = ctx.currentTime;
		const o = ctx.createOscillator();
		const g = ctx.createGain();
		o.type = 'sine';
		o.frequency.setValueAtTime(kind === 'open' ? 880 : kind === 'close' ? 520 : 1400, t);
		o.frequency.exponentialRampToValueAtTime(kind === 'open' ? 1320 : kind === 'close' ? 340 : 900, t + 0.05);
		g.gain.setValueAtTime(0.0001, t);
		g.gain.exponentialRampToValueAtTime(0.06, t + 0.005);
		g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
		o.connect(g).connect(ctx.destination);
		o.start(t);
		o.stop(t + 0.08);
	} catch {
		/* audio unavailable */
	}
}
