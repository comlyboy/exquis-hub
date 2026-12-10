import { create } from 'zustand';

import {
	getTheme,
	getUserTheme,
	saveTheme,
	saveUserTheme,
} from '@/database/preferences.db';

export type ThemeName = 'light' | 'dark';

const DEFAULT_THEME: ThemeName = 'dark';

interface IThemeStore {
	theme: ThemeName;
	/** Applies the theme now and remembers it for this person. Without an email it is only remembered for the device. */
	setTheme: (theme: ThemeName, email?: string) => void;
}

function apply(theme: ThemeName) {
	document.documentElement.dataset.theme = theme;
	useThemeStore.setState({ theme });
}

export const useThemeStore = create<IThemeStore>(() => ({
	theme: DEFAULT_THEME,
	setTheme: (theme, email) => {
		apply(theme);
		// Not being able to remember the choice must not stop it applying now.
		saveTheme(theme).catch((error) => console.warn('Theme not saved', error));
		if (email) {
			saveUserTheme(email, theme).catch((error) =>
				console.warn('Theme not saved', error),
			);
		}
	},
}));

/**
 * The look is part of the profile: when someone signs in it becomes the one they chose, or the standard dark look
 * if they never chose. The device's last theme only decides the first paint, before anyone is known.
 */
export async function applyThemeForUser(email: string) {
	let theme: ThemeName = DEFAULT_THEME;
	try {
		theme = (await getUserTheme<ThemeName>(email)) ?? DEFAULT_THEME;
	} catch (error) {
		console.warn('Saved theme not read', error);
	}
	apply(theme);
	saveTheme(theme).catch((error) => console.warn('Theme not saved', error));
}

/** Await this before the app renders, so the last used theme is there from the first paint. */
export async function initTheme() {
	let theme: ThemeName = DEFAULT_THEME;
	try {
		theme = (await getTheme<ThemeName>()) ?? DEFAULT_THEME;
	} catch (error) {
		console.warn('Saved theme not read', error);
	}
	apply(theme);
}
