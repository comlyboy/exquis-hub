import { database } from '@/database/db';

/** The sign-in on this device. Cleared when the person signs out. */
const AUTH_STORE = 'auth';
const TOKENS_KEY = 'tokens';

export interface IStoredTokens {
	token: string;
	refreshToken: string;
}

export async function saveTokens(tokens: IStoredTokens): Promise<void> {
	await database.put({ storeName: AUTH_STORE, key: TOKENS_KEY, data: tokens });
}

export async function getTokens(): Promise<IStoredTokens | null> {
	return database.get<IStoredTokens>({
		storeName: AUTH_STORE,
		key: TOKENS_KEY,
	});
}

export async function clearSession(): Promise<void> {
	await database.clear({ storeName: AUTH_STORE });
}
