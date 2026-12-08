import { create } from 'zustand';

export type ThemeName = 'light' | 'dark';

const STORAGE_KEY = 'exquis-hub-theme';

interface IThemeStore {
	theme: ThemeName;
	setTheme: (theme: ThemeName) => void;
}

function readStoredTheme(): ThemeName {
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored === 'light' || stored === 'dark') return stored;
	} catch {
		// Storage can be blocked; fall back to the device's setting.
	}
	return window.matchMedia('(prefers-color-scheme: dark)').matches
		? 'dark'
		: 'light';
}

export const useThemeStore = create<IThemeStore>((set) => ({
	theme: 'light',
	setTheme: (theme) => {
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem(STORAGE_KEY, theme);
		} catch {
			// Not remembering the choice must not stop it applying now.
		}
		set({ theme });
	},
}));

/** Call once before the app renders, so the saved theme is there from the first paint. */
export function initTheme() {
	const theme = readStoredTheme();
	document.documentElement.dataset.theme = theme;
	useThemeStore.setState({ theme });
}
