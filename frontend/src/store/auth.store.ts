import { create } from 'zustand';

import { type UserPermission } from '@/data/permissions';
import {
	getSessionData,
	saveLastSignIn,
	saveSessionData,
} from '@/database/auth.db';
import {
	listenToSession,
	loadSavedTokens,
	refreshTokens,
	sendHttpRequest,
	setCurrentBusinessId,
	setTokens,
	type IApiBusiness,
	type IApiUser,
	type IApiUserSettings,
} from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

/** What sign in and verifying an email answer with. */
interface ISignInAnswer {
	token: string;
	refreshToken: string;
	user: IApiUser;
	businesses: IApiBusiness[];
}

interface IAuthStore {
	/** True while someone is signed in. Set from the server's answer, never assumed. */
	isAuthenticated: boolean;
	session: ISession | null;
	/** The server's description of the signed-in person, kept to rebuild the session when the business changes. */
	apiUser: IApiUser | null;
	/** False until the person has been fetched once this session, so a guard can wait instead of turning anyone away. */
	hasLoadedPermissions: boolean;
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
	/** An owner moves to another of their businesses. What was loaded for the last one is forgotten. */
	switchBusiness: (businessId: string) => void;
	/** An invited person replaces the temporary password with their own and accepts the rules. Resolves false when refused. */
	activateAccount: (password: string) => Promise<boolean>;
	signOut: () => Promise<void>;
	/** Saves one or more of the person's settings to their account. Resolves false when refused. */
	updateSettings: (changes: Partial<IApiUserSettings>) => Promise<boolean>;
	/**
	 * Changes the account's preferred theme, which is the only thing the look of the app depends on. It shows at once and
	 * is put back if the server refuses it.
	 */
	updatePreferredTheme: (theme: ThemeName) => Promise<void>;
	/**
	 * Records that the welcome tour is done, so it never starts by itself again. Done here straight away; a failed save
	 * only means it may show once more.
	 */
	completeProductTour: () => Promise<void>;
	/** Used when the server sends back the person afresh, such as after a refresh. Without `businesses`, the ones already known stay. */
	setSessionFromUser: (user: IApiUser, businesses?: IApiBusiness[]) => void;
	/**
	 * Who is signed in comes from this device's saved session on every start, so a reload (even offline) keeps the
	 * person in. Nothing renders until this resolves; the server then confirms the person in the background.
	 */
	restoreAuthentication: () => Promise<void>;
	/**
	 * Asks the server who this is and what they may do now, so a role edited elsewhere reaches this tab. Skipped once
	 * done this session unless `force`. A refused refresh token signs the person out, like any other call.
	 */
	loadPermissions: (force?: boolean) => Promise<void>;
}

export type ThemeName = 'light' | 'dark';

let sessionRestoration: Promise<void> | null = null;

/** Reads the saved session once per page load. The app and every route guard wait on this same read. */
export function restoreSession() {
	sessionRestoration ??= useAuthStore.getState().restoreAuthentication();
	return sessionRestoration;
}

/** Light until the account's preferred theme says otherwise. */
const DEFAULT_THEME: ThemeName = 'light';

let pendingPermissionsRequest: Promise<void> | null = null;

export const useAuthStore = create<IAuthStore>((set, get) => {
	/**
	 * Makes this person, with these businesses, the session. They keep working in the business they were in if it is
	 * still theirs, else the one named (a business just created), else the first.
	 */
	function applySession(
		user: IApiUser,
		businesses: IApiBusiness[],
		preferredBusinessId?: string,
	) {
		const business =
			businesses.find(
				(item) =>
					item.id === (preferredBusinessId ?? get().session?.business?.id),
			) ??
			businesses[0] ??
			null;
		setCurrentBusinessId(business?.id ?? null);
		set({
			isAuthenticated: true,
			apiUser: user,
			session: buildSession(user, businesses, business),
		});
		void saveSessionData({
			user,
			businesses,
			businessId: business?.id ?? null,
		}).catch(() => {});
	}

	/** Keeps the tokens and makes the answer's person the signed-in one. */
	async function startSession(answer: ISignInAnswer) {
		await setTokens({ token: answer.token, refreshToken: answer.refreshToken });
		applySession(answer.user, answer.businesses ?? []);
		set({ hasLoadedPermissions: true });
		// Remembered so the next visit offers this account. Not remembering never blocks signing in.
		void saveLastSignIn({
			email: answer.user.email,
			name: answer.user.name,
			lastUsedAtDate: new Date().toISOString(),
		}).catch(() => {});
	}

	return {
		isAuthenticated: false,
		session: null,
		apiUser: null,
		hasLoadedPermissions: false,
		signIn: async (email, password) => {
			try {
				const { data } = await sendHttpRequest<ISignInAnswer>({
					url: '/auth/login',
					method: 'POST',
					data: { email, password },
					isPublic: true,
				});
				await startSession(data!);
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
				await startSession(data!);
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
				get().setSessionFromUser(data!.user, data!.businesses);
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
				await setTokens({
					token: data!.token,
					refreshToken: data!.refreshToken,
				});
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
				const user = get().apiUser;
				if (user) applySession(user, data!.businesses, data!.business.id);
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
		updateSettings: async (changes) => {
			const { apiUser, session } = get();
			if (!apiUser || !session) return false;
			try {
				await sendHttpRequest({
					url: '/users/me/settings',
					method: 'PATCH',
					data: changes,
				});
				applySession(
					{
						...apiUser,
						settings: {
							acceptTermsCondition: true,
							acceptEmailNotification: true,
							...apiUser.settings,
							...changes,
						},
					},
					session.businesses,
				);
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not save your settings. Please try again.');
				return false;
			}
		},
		updatePreferredTheme: async (theme) => {
			const { apiUser, session } = get();
			if (!apiUser || !session) return;
			const withTheme = (preferredTheme: ThemeName | undefined) => ({
				...apiUser,
				settings: {
					acceptTermsCondition: true,
					acceptEmailNotification: true,
					...apiUser.settings,
					preferredTheme,
				},
			});
			applySession(withTheme(theme), session.businesses);
			try {
				await sendHttpRequest({
					url: '/users/me/settings',
					method: 'PATCH',
					data: { preferredTheme: theme },
				});
			} catch (error) {
				applySession(
					withTheme(apiUser.settings?.preferredTheme),
					session.businesses,
				);
				useAlertStore
					.getState()
					.showError(error, 'Could not save your theme. Please try again.');
			}
		},
		completeProductTour: async () => {
			const { apiUser, session } = get();
			if (!apiUser || !session || !session.shouldTakeTour) return;
			applySession(
				{
					...apiUser,
					settings: {
						acceptTermsCondition: true,
						acceptEmailNotification: true,
						...apiUser.settings,
						hasCompletedProductTour: true,
					},
				},
				session.businesses,
			);
			await sendHttpRequest({
				url: '/users/me/settings',
				method: 'PATCH',
				data: { hasCompletedProductTour: true },
			}).catch(() => {});
		},
		switchBusiness: (businessId) => {
			const { apiUser, session } = get();
			if (!apiUser || !session) return;
			if (!session.businesses.some((business) => business.id === businessId)) {
				return;
			}
			applySession(apiUser, session.businesses, businessId);
			useRolesStore.getState().reset();
			useUsersStore.getState().reset();
		},
		activateAccount: async (password) => {
			try {
				const { data } = await sendHttpRequest<{ user: IApiUser }>({
					url: '/users/me/activation',
					method: 'POST',
					data: { password, acceptRules: true },
				});
				get().setSessionFromUser(data!.user);
				useAlertStore.getState().showSuccess('Your account is ready.');
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not finish setting up your account.');
				return false;
			}
		},
		signOut: async () => {
			const savedTokens = await loadSavedTokens();
			// Signed out here at once, whatever the network does. The call only retires the refresh token over there, so
			// it runs in the background and a slow or failed answer never keeps the person on the page.
			setCurrentBusinessId(null);
			set({
				isAuthenticated: false,
				session: null,
				apiUser: null,
				hasLoadedPermissions: false,
			});
			await setTokens(null);
			if (savedTokens) {
				void sendHttpRequest({
					url: '/auth/logout',
					method: 'POST',
					data: { refreshToken: savedTokens.refreshToken },
					isPublic: true,
				}).catch((error) => console.warn('Sign out not recorded', error));
			}
		},
		setSessionFromUser: (user, businesses) => {
			applySession(user, businesses ?? get().session?.businesses ?? []);
		},
		restoreAuthentication: async () => {
			const savedTokens = await loadSavedTokens();
			if (!savedTokens) return;
			const saved = await getSessionData<IApiUser, IApiBusiness>().catch(
				() => null,
			);
			if (!saved) {
				// A session saved before the businesses were kept with it: ask the server who this is.
				await refreshTokens();
				return;
			}
			applySession(saved.user, saved.businesses, saved.businessId ?? undefined);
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
						applySession(data.user, data.businesses ?? []);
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
	};
});

// A refresh keeps the session in step with the server: a role edited elsewhere reaches this tab here.
listenToSession({
	onRefreshed: (user, businesses) =>
		useAuthStore.getState().setSessionFromUser(user, businesses),
	onExpired: () => {
		setCurrentBusinessId(null);
		useAuthStore.setState({
			isAuthenticated: false,
			session: null,
			apiUser: null,
			hasLoadedPermissions: false,
		});
	},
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
	roleIds: string[];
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
		roleIds: user.roleIds,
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
			roleIds: [],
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
