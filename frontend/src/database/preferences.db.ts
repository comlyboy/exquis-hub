import { database } from '@/database/db';

/** Choices that belong to this device and stay when someone signs out. A person's own choices are keyed by their email. */
const PREFERENCES_STORE = 'preferences';
const THEME_KEY = 'theme';
const SIDEBAR_COLLAPSED_KEY = 'sidebarCollapsed';

export async function saveTheme<TTheme extends string>(
	theme: TTheme,
): Promise<void> {
	await database.put({
		storeName: PREFERENCES_STORE,
		key: THEME_KEY,
		data: theme,
	});
}

export async function getTheme<
	TTheme extends string,
>(): Promise<TTheme | null> {
	return database.get<TTheme>({ storeName: PREFERENCES_STORE, key: THEME_KEY });
}

/** One person's theme, so each profile keeps its own look on a shared device. */
export async function saveUserTheme<TTheme extends string>(
	email: string,
	theme: TTheme,
): Promise<void> {
	await database.put({
		storeName: PREFERENCES_STORE,
		key: `${THEME_KEY}:${email}`,
		data: theme,
	});
}

export async function getUserTheme<TTheme extends string>(
	email: string,
): Promise<TTheme | null> {
	return database.get<TTheme>({
		storeName: PREFERENCES_STORE,
		key: `${THEME_KEY}:${email}`,
	});
}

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

const TOUR_SEEN_KEY = 'tourSeen';

/** Whether this person has finished or closed the welcome tour, so it only starts by itself once. */
export async function getTourSeen(email: string): Promise<boolean> {
	return (
		(await database.get<boolean>({
			storeName: PREFERENCES_STORE,
			key: `${TOUR_SEEN_KEY}:${email}`,
		})) ?? false
	);
}

export async function saveTourSeen(email: string): Promise<void> {
	await database.put({
		storeName: PREFERENCES_STORE,
		key: `${TOUR_SEEN_KEY}:${email}`,
		data: true,
	});
}
