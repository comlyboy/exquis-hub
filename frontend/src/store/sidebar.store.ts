import { create } from 'zustand';

import {
	getSidebarCollapsed,
	saveSidebarCollapsed,
} from '@/database/preferences.db';

interface ISidebarStore {
	/** True when the sidebar shows only icons. Remembered on this device. */
	isCollapsed: boolean;
	toggle: () => void;
}

export const useSidebarStore = create<ISidebarStore>((set, get) => ({
	isCollapsed: true,
	toggle: () => {
		const isCollapsed = !get().isCollapsed;
		set({ isCollapsed });
		// Not being able to remember the choice must not stop it applying now.
		saveSidebarCollapsed(isCollapsed).catch((error) =>
			console.warn('Sidebar choice not saved', error),
		);
	},
}));

/** Await this before the app renders, so the sidebar is the width it was left at from the first paint. */
export async function initSidebar() {
	try {
		useSidebarStore.setState({
			isCollapsed: (await getSidebarCollapsed()) ?? false,
		});
	} catch (error) {
		console.warn('Saved sidebar choice not read', error);
	}
}
