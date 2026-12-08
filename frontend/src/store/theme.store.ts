import { create } from 'zustand';

import { getTheme, saveTheme } from '@/database/preferences.db';

export type ThemeName = 'light' | 'dark';

interface IThemeStore {
	theme: ThemeName;
	setTheme: (theme: ThemeName) => void;
}

export const useThemeStore = create<IThemeStore>((set) => ({
	theme: 'light',
	setTheme: (theme) => {
		document.documentElement.dataset.theme = theme;
		set({ theme });
		// Not being able to remember the choice must not stop it applying now.
		saveTheme(theme).catch((error) => console.warn('Theme not saved', error));
	},
}));

/** The saved theme, or the device's setting when there is none or storage is blocked. */
async function readTheme(): Promise<ThemeName> {
	try {
		const savedTheme = await getTheme<ThemeName>();
		if (savedTheme) return savedTheme;
	} catch (error) {
		console.warn('Saved theme not read', error);
	}
	return window.matchMedia('(prefers-color-scheme: dark)').matches
		? 'dark'
		: 'light';
}

/** Await this before the app renders, so the saved theme is there from the first paint. */
export async function initTheme() {
	const theme = await readTheme();
	document.documentElement.dataset.theme = theme;
	useThemeStore.setState({ theme });
}
