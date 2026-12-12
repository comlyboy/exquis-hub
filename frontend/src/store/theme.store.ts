import { create } from 'zustand';

import { getTheme, saveTheme } from '@/database/preferences.db';

export type ThemeName = 'light' | 'dark';

/** Light until the person's profile, or this device's last choice, says otherwise. */
const DEFAULT_THEME: ThemeName = 'light';

interface IThemeStore {
	theme: ThemeName;
	/** Applies the theme now and remembers it for this device's first paint. Saving it to the account is the auth store's job. */
	setTheme: (theme: ThemeName) => void;
}

function apply(theme: ThemeName) {
	document.documentElement.dataset.theme = theme;
	useThemeStore.setState({ theme });
}

export const useThemeStore = create<IThemeStore>(() => ({
	theme: DEFAULT_THEME,
	setTheme: (theme) => {
		apply(theme);
		// Not being able to remember the choice must not stop it applying now.
		saveTheme(theme).catch((error) => console.warn('Theme not saved', error));
	},
}));

/**
 * The look is part of the profile: the theme saved on the account is applied once the account is known. Nothing
 * happens when the account has no preference yet. The device's last theme only decides the first paint, before anyone
 * is known.
 */
export function applyPreferredTheme(
	preferredTheme: ThemeName | null | undefined,
) {
	if (!preferredTheme) return;
	useThemeStore.getState().setTheme(preferredTheme);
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
