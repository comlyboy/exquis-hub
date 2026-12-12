/**
 * Inline styles shared by the email templates. Email clients ignore most stylesheets, so every element carries its own.
 * The look follows the app: Outfit (falling back to the system sans), the logo colours, a deeper blue for buttons.
 */
export const mailFont = "Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif";

export const mailColours = {
	ink: '#111112',
	body: '#3a3a3f',
	mute: '#5c5c61',
	rule: '#e4e6ec',
	page: '#eef2f8',
	/** Deeper than the app's blue: white text on it passes contrast at body size. */
	button: '#0069d9',
	panel: '#eaf3ff',
	panelInk: '#0b2a4a',
} as const;

export const paragraphStyle = `margin:0 0 20px 0;font-family:${mailFont};font-size:16px;line-height:1.6;color:${mailColours.body};`;

/** The six logo colours, left to right, for the strip along the top of every email and the wordmark letters. */
export const logoColours = [
	'#29bdeb',
	'#f08d1e',
	'#f73366',
	'#0080ff',
	'#00c0ab',
	'#595acd',
] as const;
