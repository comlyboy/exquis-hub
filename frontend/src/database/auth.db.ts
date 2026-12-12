import { database } from '@/database/db';

/** The sign-in on this device, and the accounts it remembers. */
const AUTH_STORE = 'auth';
const TOKENS_KEY = 'tokens';
const USER_KEY = 'user';
const LAST_SIGN_INS_KEY = 'lastSignIns';

export interface IStoredTokens {
	token: string;
	refreshToken: string;
}

/**
 * An account that signed in on this device. Name and email are not secrets. A shared computer can remember
 * several, so `lastUsedAtDate` orders them, newest first.
 */
export interface ILastSignIn {
	email: string;
	name: string;
	lastUsedAtDate: string;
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

/** What this device keeps of the session: who is signed in, their businesses, and the one they are working in. */
export interface ISavedSessionData<TUser, TBusiness> {
	user: TUser;
	businesses: TBusiness[];
	businessId: string | null;
}

/** So a reload (even offline) starts signed in, in the same business. */
export async function saveSessionData<TUser, TBusiness>(
	data: ISavedSessionData<TUser, TBusiness>,
): Promise<void> {
	await database.put({ storeName: AUTH_STORE, key: USER_KEY, data });
}

/** Null when nothing is saved, or what is saved comes from before businesses were kept with it. */
export async function getSessionData<
	TUser,
	TBusiness,
>(): Promise<ISavedSessionData<TUser, TBusiness> | null> {
	const saved = await database.get<ISavedSessionData<TUser, TBusiness>>({
		storeName: AUTH_STORE,
		key: USER_KEY,
	});
	return saved && Array.isArray(saved.businesses) ? saved : null;
}

/** Ends the sign-in. The accounts the device remembers stay, so the next person can pick theirs. */
export async function clearSession(): Promise<void> {
	await Promise.all([
		database.remove({ storeName: AUTH_STORE, key: TOKENS_KEY }),
		database.remove({ storeName: AUTH_STORE, key: USER_KEY }),
	]);
}

/** Every remembered account, newest first. */
export async function getLastSignIns(): Promise<ILastSignIn[]> {
	const stored = await database.get<Record<string, unknown>>({
		storeName: AUTH_STORE,
		key: LAST_SIGN_INS_KEY,
	});
	return Object.values(stored ?? {})
		.filter(
			(value): value is ILastSignIn =>
				typeof (value as ILastSignIn)?.email === 'string' &&
				typeof (value as ILastSignIn)?.name === 'string',
		)
		.map((value) => ({
			email: value.email,
			name: value.name,
			lastUsedAtDate:
				typeof value.lastUsedAtDate === 'string' ? value.lastUsedAtDate : '',
		}))
		.sort((first, second) =>
			second.lastUsedAtDate.localeCompare(first.lastUsedAtDate),
		);
}

async function writeLastSignIns(accounts: Record<string, ILastSignIn>) {
	await database.put({
		storeName: AUTH_STORE,
		key: LAST_SIGN_INS_KEY,
		data: accounts,
	});
}

async function readLastSignInMap() {
	return (
		(await database.get<Record<string, ILastSignIn>>({
			storeName: AUTH_STORE,
			key: LAST_SIGN_INS_KEY,
		})) ?? {}
	);
}

/** Remembers an account, keyed by its email without regard to case. */
export async function saveLastSignIn(account: ILastSignIn): Promise<void> {
	const accounts = await readLastSignInMap();
	accounts[account.email.trim().toLowerCase()] = account;
	await writeLastSignIns(accounts);
}

export async function removeLastSignIn(email: string): Promise<void> {
	const accounts = await readLastSignInMap();
	delete accounts[email.trim().toLowerCase()];
	await writeLastSignIns(accounts);
}
