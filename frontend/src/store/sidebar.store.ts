import { create } from 'zustand';

interface ISidebarStore {
	/** True when the sidebar shows only icons. */
	isCollapsed: boolean;
	toggle: () => void;
}

export const useSidebarStore = create<ISidebarStore>((set, get) => ({
	isCollapsed: false,
	toggle: () => set({ isCollapsed: !get().isCollapsed }),
}));
