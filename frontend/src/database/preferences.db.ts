import { database } from '@/database/db';

/** Choices that belong to this device and stay when someone signs out. A person's own choices are keyed by their email. */
const PREFERENCES_STORE = 'preferences';
const SIDEBAR_COLLAPSED_KEY = 'sidebarCollapsed';
export async function saveSidebarCollapsed(
	isCollapsed: boolean,
): Promise<void> {
	await database.put({
		storeName: PREFERENCES_STORE,
		key: SIDEBAR_COLLAPSED_KEY,
		data: isCollapsed,
	});
}

export async function getSidebarCollapsed(): Promise<boolean | null> {
	return database.get<boolean>({
		storeName: PREFERENCES_STORE,
		key: SIDEBAR_COLLAPSED_KEY,
	});
}
