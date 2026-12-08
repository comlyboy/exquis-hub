import { database } from '@/database/db';

/** Choices that belong to this device and stay when someone signs out. */
const PREFERENCES_STORE = 'preferences';
const THEME_KEY = 'theme';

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
