import { database } from '@/database/db';
import { type IApiBusiness, type IApiUser } from '@/lib/http';

/** The sign-in on this device (who, and the tokens), the business information, and the accounts it remembers. */
const AUTH_STORE = 'auth';
const AUTH_KEY = 'auth';
const BUSINESS_KEY = 'business';
const LAST_SIGN_INS_KEY = 'lastSignIns';

/** Everything this device keeps of a session. */
export interface IAuthData {
	token: string;
	/** Renews `token` when it expires. Saved with it, in the same record. */
	refreshToken: string;
	user: IApiUser;
	/** The business the session works in; every request is scoped to it. Missing until an owner creates their first. */
	business?: IApiBusiness | null;
	/** Every business the person works in. An owner may have several; anyone else has the one they were invited into. */
	businesses?: IApiBusiness[];
}

type IAuthRecord = Pick<IAuthData, 'token' | 'refreshToken' | 'user'>;
type IBusinessRecord = Omit<IAuthData, 'token' | 'refreshToken' | 'user'>;

/**
 * An account that signed in on this device. Name and email are not secrets. A shared computer can remember
 * several, so `lastUsedAtDate` orders them, newest first.
 */
export interface ILastSignIn {
	email: string;
	name: string;
	lastUsedAtDate: string;
}

/** Saves the session as two records: who is signed in, and which business it works with. */
export async function saveAuthData(authData: IAuthData): Promise<void> {
	const { token, refreshToken, user, ...businessData } = authData;
	await Promise.all([
		database.put<IAuthRecord>({
			storeName: AUTH_STORE,
			key: AUTH_KEY,
			data: { token, refreshToken, user },
		}),
		database.put<IBusinessRecord>({
			storeName: AUTH_STORE,
			key: BUSINESS_KEY,
			data: businessData,
		}),
	]);
}

/** Reads the two records back as one session. Null when nobody is signed in. */
export async function getAuthData(): Promise<IAuthData | null> {
	const [auth, businessData] = await Promise.all([
		database.get<IAuthRecord>({ storeName: AUTH_STORE, key: AUTH_KEY }),
		database.get<IBusinessRecord>({ storeName: AUTH_STORE, key: BUSINESS_KEY }),
	]);
	return auth?.token ? { ...businessData, ...auth } : null;
}

/** Ends the sign-in. The accounts the device remembers stay, so the next person can pick theirs. */
export async function clearAuthData(): Promise<void> {
	await Promise.all([
		database.remove({ storeName: AUTH_STORE, key: AUTH_KEY }),
		database.remove({ storeName: AUTH_STORE, key: BUSINESS_KEY }),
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
	await database.put({
		storeName: AUTH_STORE,
		key: LAST_SIGN_INS_KEY,
		data: accounts,
	});
}

export async function removeLastSignIn(email: string): Promise<void> {
	const accounts = await readLastSignInMap();
	delete accounts[email.trim().toLowerCase()];
	await database.put({
		storeName: AUTH_STORE,
		key: LAST_SIGN_INS_KEY,
		data: accounts,
	});
}
