import { database } from '@/database/db';

/** Who is signed in on this device. Cleared when they sign out. */
const AUTH_STORE = 'auth';
const EMAIL_KEY = 'email';

export async function saveSignedInEmail(email: string): Promise<void> {
	await database.put({ storeName: AUTH_STORE, key: EMAIL_KEY, data: email });
}

export async function getSignedInEmail(): Promise<string | null> {
	return database.get<string>({ storeName: AUTH_STORE, key: EMAIL_KEY });
}

export async function clearSession(): Promise<void> {
	await database.clear({ storeName: AUTH_STORE });
}
