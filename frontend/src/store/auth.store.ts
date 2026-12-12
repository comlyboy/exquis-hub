import { create } from 'zustand';

import { type UserPermission } from '@/data/permissions';
import {
	clearAuthData,
	getAuthData,
	saveAuthData,
	saveLastSignIn,
} from '@/database/auth.db';
import {
	sendHttpRequest,
	type IApiBusiness,
	type IApiUser,
	type IApiUserSettings,
} from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

export type ThemeName = 'light' | 'dark';

/** Light until the account's preferred theme says otherwise. */
const DEFAULT_THEME: ThemeName = 'light';

/** What sign in and register answer with. */
interface ISignInAnswer {
	token: string;
	refreshToken: string;
	user: IApiUser;
	businesses: IApiBusiness[];
}

interface IAuthStore {
	/** The server's description of the signed-in person. Who is signed in comes from the server's answer, never assumed. */
	user: IApiUser | null;
	token: string | null;
	/** Renews `token` when it expires. Saved in the same record as the token. */
	refreshToken: string | null;
	/** The business everything in the app works in. An owner may have several; there is none until the first is created. */
	business: IApiBusiness | null;
	/** Every business the person works in. An owner may have several; anyone else has the one they were invited into. */
	businesses: IApiBusiness[];
	isAuthenticated: boolean;
	/** False until the person has been fetched once this session, so a guard can wait instead of turning anyone away. */
	hasLoadedPermissions: boolean;
	/** The signed-in person as the app reads them, built from `user`, `business` and `businesses`. */
	session: ISession | null;

	/** Starts a session from a sign in or register answer. */
	login: (authData: ISignInAnswer) => void;
	/**
	 * Tells the server so the refresh token stops working everywhere, not just on this device; if the request fails the
	 * device is still signed out locally.
	 */
	logout: () => void;
	/**
	 * Swaps in a fresh access token after the refresh token renewed it, and saves it with the session. A refresh also
	 * carries the person and their businesses as they are now, so a change made elsewhere (a role edited) reaches an
	 * already signed in session.
	 */
	setAccessToken: (
		token: string,
		freshUser?: IApiUser,
		freshBusinesses?: IApiBusiness[],
	) => Promise<void>;
	/** Who is signed in comes from the device's saved session on every start. Nothing renders until this resolves. */
	restoreAuthentication: () => Promise<void>;
	/**
	 * Asks the server who this is and what they may do now, so a role edited elsewhere reaches this tab. Skipped once done
	 * this session unless `force`.
	 */
	loadPermissions: (force?: boolean) => Promise<void>;

	/** Signs in. Failures are shown to the person as an alert, so this never throws; it resolves false when refused. */
	signIn: (email: string, password: string) => Promise<boolean>;
	/**
	 * The owner's account, pending the code emailed to them, and signed in at once so they can go on to create their
	 * business. Resolves false when refused.
	 */
	register: (values: {
		name: string;
		email: string;
		password: string;
	}) => Promise<boolean>;
	/** The signed-in owner enters the emailed code, which activates the account. Resolves false when refused. */
	verifyEmail: (verificationCode: string) => Promise<boolean>;
	/** Asks for a new verification code for the signed-in owner. Resolves false when refused. */
	resendVerification: () => Promise<boolean>;
	/** Emails a reset code. Also how an invited person gets the code to set a first password. */
	requestPasswordReset: (email: string) => Promise<boolean>;
	resetPassword: (values: {
		email: string;
		verificationCode: string;
		password: string;
	}) => Promise<boolean>;
	/** Needs the current password. Other devices are signed out; this one carries on with fresh tokens. */
	changePassword: (
		currentPassword: string,
		newPassword: string,
	) => Promise<boolean>;
	/** An owner creates a business, as many as they like, and starts working in it. Resolves false when refused. */
	createBusiness: (values: {
		name: string;
		address?: string;
	}) => Promise<boolean>;
	/**
	 * Makes another of the owner's businesses the one the app works in, then reloads into it. Reloading starts every
	 * store fresh under it, rather than trusting each one to notice the switch and fetch again.
	 */
	switchBusiness: (businessId: string) => Promise<void>;
	/** An invited person replaces the temporary password with their own and accepts the rules. Resolves false when refused. */
	activateAccount: (password: string) => Promise<boolean>;
	/** Records that the person verified or activated, from the server's answer. */
	setUser: (user: IApiUser, businesses?: IApiBusiness[]) => void;
	/** Saves one or more of the person's settings to their account. Resolves false when refused. */
	updateSettings: (changes: Partial<IApiUserSettings>) => Promise<boolean>;
	/**
	 * Changes the account's preferred theme, which is the only thing the look of the app depends on. The app only
	 * switches once the server has saved it; if the server refuses, nothing changes and the person is told.
	 */
	updatePreferredTheme: (theme: ThemeName) => Promise<void>;
	/**
	 * Records that the welcome tour was finished (the person pressed Done), so it never starts by itself again. A tour
	 * that was only closed does not count: it comes back until this has been called. Done here straight away; a failed
	 * save only means it may show once more.
	 */
	completeProductTour: () => Promise<void>;
}

let sessionRestoration: Promise<void> | null = null;

/** Reads the saved session once per page load. The app and every route guard wait on this same read. */
export function restoreSession() {
	sessionRestoration ??= useAuthStore.getState().restoreAuthentication();
	return sessionRestoration;
}

let pendingPermissionsRequest: Promise<void> | null = null;

const signedOutState = {
	user: null,
	token: null,
	refreshToken: null,
	business: null,
	businesses: [],
	isAuthenticated: false,
	hasLoadedPermissions: false,
	session: null,
};

/** The business to work in: the one asked for if it is still theirs, else the one they were in, else the first. */
function chooseBusiness(
	businesses: IApiBusiness[],
	...preferredIds: (string | undefined)[]
) {
	for (const id of preferredIds) {
		const found = businesses.find((business) => business.id === id);
		if (found) return found;
	}
	return businesses[0] ?? null;
}

export const useAuthStore = create<IAuthStore>((set, get) => {
	/**
	 * Makes this person, with these businesses, the current ones, and saves them with the tokens. They keep working in the
	 * business they were in if it is still theirs, unless another is named (one just created).
	 */
	function apply(
		user: IApiUser,
		businesses: IApiBusiness[],
		preferredBusinessId?: string,
	) {
		const business = chooseBusiness(
			businesses,
			preferredBusinessId,
			get().business?.id,
		);
		set({
			user,
			business,
			businesses,
			isAuthenticated: true,
			session: buildSession(user, businesses, business),
		});
		const { token, refreshToken } = get();
		if (token && refreshToken) {
			void saveAuthData({
				token,
				refreshToken,
				user,
				business,
				businesses,
			}).catch(() => {});
		}
	}

	/** Changes one thing about the person's settings in memory, shown at once. */
	function withSettings(user: IApiUser, changes: Partial<IApiUserSettings>) {
		return {
			...user,
			settings: {
				acceptTermsCondition: true,
				acceptEmailNotification: true,
				...user.settings,
				...changes,
			},
		};
	}

	return {
		...signedOutState,

		login: ({ token, refreshToken, user, businesses }) => {
			set({ token, refreshToken, hasLoadedPermissions: true });
			apply(user, businesses ?? []);
			// Remembered so the next visit offers this account. Not remembering never blocks signing in.
			void saveLastSignIn({
				email: user.email,
				name: user.name,
				lastUsedAtDate: new Date().toISOString(),
			}).catch(() => {});
		},

		logout: () => {
			const { refreshToken } = get();
			if (refreshToken) {
				void sendHttpRequest({
					url: '/auth/logout',
					method: 'POST',
					data: { refreshToken },
					isPublic: true,
				}).catch((error) => console.warn('Sign out not recorded', error));
			}
			void clearAuthData();
			set(signedOutState);
		},

		setAccessToken: async (token, freshUser, freshBusinesses) => {
			set({ token });
			const { user, businesses } = get();
			const nextUser = freshUser ?? user;
			if (nextUser) apply(nextUser, freshBusinesses ?? businesses);
		},

		restoreAuthentication: async () => {
			const authData = await getAuthData().catch(() => null);
			if (!authData?.token) return;
			const businesses = authData.businesses ?? [];
			set({
				token: authData.token,
				refreshToken: authData.refreshToken,
			});
			apply(authData.user, businesses, authData.business?.id);
			// The person, their roles and their businesses may have changed since they last signed in.
			void get().loadPermissions();
		},

		loadPermissions: (force = false) => {
			if (!force && get().hasLoadedPermissions) return Promise.resolve();
			// Restoring the session and a route guard can both ask at once; they share one request.
			pendingPermissionsRequest ??= (async () => {
				try {
					const { data } = await sendHttpRequest<{
						user: IApiUser;
						businesses: IApiBusiness[];
					}>({ url: '/users/me' });
					if (data?.user && get().isAuthenticated) {
						apply(data.user, data.businesses ?? []);
					}
				} catch {
					// Offline or a hiccup: the saved person stays. The server still decides what each request may do.
				} finally {
					if (get().isAuthenticated) set({ hasLoadedPermissions: true });
					pendingPermissionsRequest = null;
				}
			})();
			return pendingPermissionsRequest;
		},

		signIn: async (email, password) => {
			try {
				const { data } = await sendHttpRequest<ISignInAnswer>({
					url: '/auth/login',
					method: 'POST',
					data: { email, password },
					isPublic: true,
				});
				get().login(data!);
				return true;
			} catch (error) {
				useAlertStore.getState().showError(error, 'Could not sign in.');
				return false;
			}
		},
		register: async (values) => {
			try {
				const { data } = await sendHttpRequest<ISignInAnswer>({
					url: '/auth/register',
					method: 'POST',
					data: values,
					isPublic: true,
				});
				get().login(data!);
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not create the account.');
				return false;
			}
		},
		verifyEmail: async (verificationCode) => {
			try {
				const { data } = await sendHttpRequest<{
					user: IApiUser;
					businesses: IApiBusiness[];
				}>({
					url: '/auth/verify-email',
					method: 'POST',
					data: { verificationCode },
				});
				get().setUser(data!.user, data!.businesses);
				return true;
			} catch (error) {
				useAlertStore.getState().showError(error, 'Could not verify the code.');
				return false;
			}
		},
		resendVerification: async () => {
			try {
				await sendHttpRequest({
					url: '/auth/resend-verification',
					method: 'POST',
				});
				useAlertStore.getState().showSuccess('A new code is on its way');
				return true;
			} catch (error) {
				useAlertStore.getState().showError(error, 'Could not send a code.');
				return false;
			}
		},
		requestPasswordReset: async (email) => {
			try {
				await sendHttpRequest({
					url: '/auth/forgot-password',
					method: 'POST',
					data: { email },
					isPublic: true,
				});
				return true;
			} catch (error) {
				useAlertStore.getState().showError(error, 'Could not send a code.');
				return false;
			}
		},
		resetPassword: async (values) => {
			try {
				await sendHttpRequest({
					url: '/auth/reset-password',
					method: 'POST',
					data: values,
					isPublic: true,
				});
				useAlertStore
					.getState()
					.showSuccess('Password set. Sign in with it now.');
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not set the password.');
				return false;
			}
		},
		changePassword: async (currentPassword, newPassword) => {
			try {
				const { data } = await sendHttpRequest<{
					token: string;
					refreshToken: string;
				}>({
					url: '/auth/password',
					method: 'PATCH',
					data: { currentPassword, newPassword },
				});
				set({ refreshToken: data!.refreshToken });
				await get().setAccessToken(data!.token);
				useAlertStore
					.getState()
					.showSuccess('Password changed. Other devices are signed out.');
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not change the password.');
				return false;
			}
		},
		createBusiness: async ({ name, address }) => {
			try {
				const { data } = await sendHttpRequest<{
					business: IApiBusiness;
					businesses: IApiBusiness[];
				}>({
					url: '/businesses',
					method: 'POST',
					data: {
						name,
						...(address ? { address } : {}),
						// The owner's own time zone, so the business starts in the right one.
						timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
					},
				});
				const { user } = get();
				if (user) apply(user, data!.businesses, data!.business.id);
				// Another business means other roles and people.
				useRolesStore.getState().reset();
				useUsersStore.getState().reset();
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not create the business.');
				return false;
			}
		},
		switchBusiness: async (businessId) => {
			const { user, token, refreshToken, businesses } = get();
			const business = businesses.find((item) => item.id === businessId);
			if (!user || !token || !refreshToken || !business) return;
			// Saved before the reload so the session comes back in the new business.
			await saveAuthData({
				token,
				refreshToken,
				user,
				business,
				businesses,
			}).catch(() => {});
			window.location.assign('/');
		},
		activateAccount: async (password) => {
			try {
				const { data } = await sendHttpRequest<{ user: IApiUser }>({
					url: '/users/me/activation',
					method: 'POST',
					data: { password, acceptRules: true },
				});
				get().setUser(data!.user);
				useAlertStore.getState().showSuccess('Your account is ready.');
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not finish setting up your account.');
				return false;
			}
		},
		setUser: (user, businesses) => {
			apply(user, businesses ?? get().businesses);
		},
		updateSettings: async (changes) => {
			const { user } = get();
			if (!user) return false;
			try {
				await sendHttpRequest({
					url: '/users/me/settings',
					method: 'PATCH',
					data: changes,
				});
				// Whatever else changed while the request was out is kept: build on the person as they are now.
				apply(withSettings(get().user ?? user, changes), get().businesses);
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not save your settings. Please try again.');
				return false;
			}
		},
		updatePreferredTheme: async (theme) => {
			// Only a theme the server has saved is applied, so what is on screen always matches the account.
			await get().updateSettings({ preferredTheme: theme });
		},
		completeProductTour: async () => {
			const { user, session, businesses } = get();
			if (!user || !session?.shouldTakeTour) return;
			apply(withSettings(user, { hasCompletedProductTour: true }), businesses);
			await sendHttpRequest({
				url: '/users/me/settings',
				method: 'PATCH',
				data: { hasCompletedProductTour: true },
			}).catch(() => {});
		},
	};
});

export interface ISession {
	name: string;
	department: string;
	jobTitle: string;
	/** Still on the temporary password from the invitation: must set their own before using the app. */
	isInvited: boolean;
	/** An owner who has registered but not yet entered the emailed code. */
	isPendingVerification: boolean;
	/** The look of the app: the account's preferred theme, light until it says otherwise. */
	preferredTheme: ThemeName;
	/** `false` on a new account (set by the server): the welcome tour starts by itself until it is finished or closed. */
	shouldTakeTour: boolean;
	/** The business they are working in: an owner's chosen one, or the one they were invited into. */
	business: IApiBusiness | null;
	/** Every business they work in. An owner may have several; there is none until the first is created. */
	businesses: IApiBusiness[];
	firstName: string;
	initials: string;
	email: string;
	isOwner: boolean;
	hasBusiness: boolean;
	/** The ids of the roles they hold. An owner holds every permission without one. */
	roles: string[];
	permissions: UserPermission[];
}

function buildSession(
	user: IApiUser,
	businesses: IApiBusiness[],
	business: IApiBusiness | null,
): ISession {
	const parts = user.name.split(' ');
	return {
		name: user.name,
		department: user.department,
		jobTitle: user.jobTitle,
		isInvited: user.status === 'Invited',
		isPendingVerification: user.status === 'Pending verification',
		preferredTheme: user.settings?.preferredTheme ?? DEFAULT_THEME,
		shouldTakeTour: user.settings?.hasCompletedProductTour === false,
		firstName: parts[0] ?? user.name,
		initials: parts
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase(),
		email: user.email,
		isOwner: user.isOwner,
		business,
		businesses,
		hasBusiness: businesses.length > 0,
		roles: user.roles ?? [],
		permissions: user.permissions as UserPermission[],
	};
}

/**
 * Owners always may; no requirement means anyone may; otherwise any one of the permissions is enough.
 * The server must repeat every one of these checks: hiding a button protects nothing.
 */
export function hasPermission(
	session: ISession | null,
	requiredPermissions?: UserPermission[],
) {
	if (!session) return false;
	if (session.isOwner || !requiredPermissions?.length) return true;
	return requiredPermissions.some((permission) =>
		session.permissions.includes(permission),
	);
}

/** The signed-in person. Re-renders when they sign in or out, or a refresh brings new roles. */
export function useSession() {
	return useAuthStore((state) => state.session);
}

/** For pages inside the signed-in area, where there is always someone. */
export function useCurrentUser(): ISession {
	const session = useSession();
	return (
		session ?? {
			name: '',
			department: '',
			jobTitle: '',
			isInvited: false,
			isPendingVerification: false,
			preferredTheme: DEFAULT_THEME,
			shouldTakeTour: false,
			firstName: '',
			initials: '',
			email: '',
			isOwner: false,
			business: null,
			businesses: [],
			hasBusiness: false,
			roles: [],
			permissions: [],
		}
	);
}

/** The look of the app. It depends on nothing but the signed-in person's preferred theme: light for everyone else. */
export function useTheme() {
	return useAuthStore(
		(state) => state.session?.preferredTheme ?? DEFAULT_THEME,
	);
}

/** Whether to show something gated by these permissions. For a component. */
export function useCanView(requiredPermissions?: UserPermission[]) {
	return hasPermission(useSession(), requiredPermissions);
}

/** For route loaders, outside React. */
export function getSession() {
	return useAuthStore.getState().session;
}
