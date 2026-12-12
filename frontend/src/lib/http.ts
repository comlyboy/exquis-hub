import {
	clearSession,
	getTokens,
	saveTokens,
	type IStoredTokens,
} from '@/database/auth.db';

/** Where the server is. Set `VITE_API_URL` for a deployed build; locally it is the dev server. */
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3200/v1';

/** A failed request, with the message the server gave, ready to show. */
export class ApiError extends Error {
	readonly statusCode: number;

	constructor(message: string, statusCode: number) {
		super(message);
		this.statusCode = statusCode;
	}
}

interface IApiEnvelope<TData> {
	success: boolean;
	statusCode: number;
	message?: string | string[];
	data?: TData;
}

/** What a person chooses about their own account. The profile decides the theme. */
export interface IApiUserSettings {
	acceptTermsCondition: boolean;
	acceptSmsNotification?: boolean;
	acceptEmailNotification: boolean;
	preferredTheme?: 'light' | 'dark';
	hasCompletedProductTour?: boolean;
}

/** The server's user, as the sign-in and refresh answers carry them. */
export interface IApiUser {
	id: string;
	email: string;
	name: string;
	department: string;
	jobTitle: string;
	roleIds: string[];
	isOwner: boolean;
	/**
	 * `hasCompletedProductTour` is `false` on a new account, which starts the welcome tour, and `true` once the person
	 * finishes or closes it. Accounts without it never see the tour.
	 */
	settings?: IApiUserSettings;
	/** `Invited` until the person has replaced the temporary password from their invitation with their own. */
	status: string;
	permissions: string[];
}

/** A business, as the server describes it. An owner may have several; everyone else has the one they were invited into. */
export interface IApiBusiness {
	id: string;
	name: string;
	address?: string;
	ownerId: string;
	settings: { timeZone: string; clockFormat: string; dateFormat: string };
}

interface ISessionListeners {
	/** A refresh gave a new access token and the person as they are now. */
	onRefreshed: (user: IApiUser, businesses: IApiBusiness[]) => void;
	/** The refresh token no longer works: the person has to sign in again. */
	onExpired: () => void;
}

let tokens: IStoredTokens | null = null;
let listeners: ISessionListeners | null = null;
let refreshInFlight: Promise<boolean> | null = null;
/** The business every request is for, sent as the `business_id` header. */
let currentBusinessId: string | null = null;

export function setCurrentBusinessId(businessId: string | null) {
	currentBusinessId = businessId;
}

/** The auth store registers here, so the client can tell it about refreshes without importing it. */
export function listenToSession(sessionListeners: ISessionListeners) {
	listeners = sessionListeners;
}

export async function setTokens(newTokens: IStoredTokens | null) {
	tokens = newTokens;
	if (newTokens) await saveTokens(newTokens);
	else await clearSession();
}

/** Reads what a previous visit saved, so a reload keeps the person signed in. */
export async function loadSavedTokens() {
	tokens = await getTokens().catch(() => null);
	return tokens;
}

async function send<TData>(
	path: string,
	method: string,
	body: unknown,
	accessToken: string | null,
): Promise<IApiEnvelope<TData>> {
	if (typeof navigator !== 'undefined' && !navigator.onLine) {
		throw new ApiError('No internet connection!', 0);
	}
	let response: Response;
	try {
		response = await fetch(`${API_URL}${path}`, {
			method,
			headers: {
				...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
				...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
				...(accessToken && currentBusinessId
					? { business_id: currentBusinessId }
					: {}),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		});
	} catch {
		throw new ApiError('Cannot reach the server. Check your connection.', 0);
	}
	const envelope = (await response
		.json()
		.catch(() => null)) as IApiEnvelope<TData> | null;
	if (!response.ok || !envelope?.success) {
		const message = envelope?.message;
		throw new ApiError(
			(Array.isArray(message) ? message[0] : message) ??
				'Something went wrong. Try again.',
			response.status,
		);
	}
	return envelope;
}

/** One refresh at a time: several requests failing together share it. Resolves false when the sign-in is over. */
function refreshTokens() {
	refreshInFlight ??= (async () => {
		if (!tokens) return false;
		try {
			const { data } = await send<{
				token: string;
				user: IApiUser;
				businesses: IApiBusiness[];
			}>('/auth/refresh', 'POST', { refreshToken: tokens.refreshToken }, null);
			await setTokens({
				token: data!.token,
				refreshToken: tokens.refreshToken,
			});
			listeners?.onRefreshed(data!.user, data!.businesses ?? []);
			return true;
		} catch (error) {
			// Only a refused refresh token ends the sign-in. A dropped connection must not sign anyone out.
			if (error instanceof ApiError && error.statusCode > 0) {
				await setTokens(null);
				listeners?.onExpired();
			}
			return false;
		} finally {
			refreshInFlight = null;
		}
	})();
	return refreshInFlight;
}

/**
 * Calls the server: `sendHttpRequest({ url: '/auth/login', method: 'POST', data: { ... }, isPublic: true })`. A
 * protected call that gets 401 is retried once after a refresh, so an expired access token (15 minutes) is
 * invisible to the person using the app. Resolves with the server's envelope, so the payload is `.data`.
 */
export async function sendHttpRequest<TData = undefined>({
	url,
	method = 'GET',
	data,
	isPublic = false,
}: {
	url: string;
	method?: string;
	data?: unknown;
	/** True for calls made before sign in, which carry no access token. */
	isPublic?: boolean;
}): Promise<IApiEnvelope<TData>> {
	try {
		return await send<TData>(
			url,
			method,
			data,
			isPublic ? null : (tokens?.token ?? null),
		);
	} catch (error) {
		const isExpiredToken =
			!isPublic && error instanceof ApiError && error.statusCode === 401;
		if (!isExpiredToken || !(await refreshTokens())) throw error;
		return send<TData>(url, method, data, tokens?.token ?? null);
	}
}

/** Exchanges the saved refresh token for a fresh access token. For restoring a session on page load. */
export { refreshTokens };
