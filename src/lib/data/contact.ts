/** Design roots ([09]) + contact ([10]). */
export const designRoots = {
	title: 'Before code, there was design.',
	body: '80+ clients across YouTube, music, food and fashion. The full archive lives on my design portfolio.',
	cta: 'View design portfolio'
} as const;

export const contact = {
	headline: { first: "Let's", boxed: 'Build' }
} as const;

/**
 * Messages app. With `formspree` set (e.g. 'https://formspree.io/f/xxxx') messages post there; otherwise the
 * composer opens the visitor's mail app (mailto fallback).
 */
export const messages = {
	formspree: '',
	greeting: ['Hey! 👋', 'I design brands and build the products behind them. Say hi, or tell me what you are building.'],
	placeholder: 'iMessage',
	sentNote: 'Sent. I usually reply within a day.'
} as const;
