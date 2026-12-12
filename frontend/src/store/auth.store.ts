import { create } from 'zustand';

import { type UserPermission } from '@/data/permissions';
import { getUser, saveLastSignIn, saveUser } from '@/database/auth.db';
import {
	ApiError,
	listenToSession,
	loadSavedTokens,
	refreshTokens,
	sendHttpRequest,
	setTokens,
	type IApiUser,
} from '@/lib/http';
import { useAlertStore } from '@/store/alert.store';
import { applyThemeForUser } from '@/store/theme.store';

/** What sign in and verifying an email answer with. */
interface ISignInAnswer {
	token: string;
	refreshToken: string;
	user: IApiUser;
}

interface IAuthStore {
	/** True while someone is signed in. Set from the server's answer, never assumed. */
	isAuthenticated: boolean;
	session: ISession | null;
	/** False until the person has been fetched once this session, so a guard can wait instead of turning anyone away. */
	hasLoadedPermissions: boolean;
	/**
	 * Signs in. Failures are shown to the person as an alert, so this never throws: `unverified` means the owner has
	 * not yet entered the emailed code, and the page should send them to verify.
	 */
	signIn: (
		email: string,
		password: string,
	) => Promise<'signedIn' | 'unverified' | 'failed'>;
	/** The owner's account, pending the code emailed to them. Resolves false when refused. */
	register: (values: {
		name: string;
		email: string;
		password: string;
	}) => Promise<boolean>;
	/** The emailed code activates the owner and signs them in. Resolves false when refused. */
	verifyEmail: (email: string, verificationCode: string) => Promise<boolean>;
	/** Asks for a new verification code. Resolves false when refused. */
	resendVerification: (email: string) => Promise<boolean>;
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
	/** The verified owner creates their business, and becomes its owner. Resolves false when refused. */
	createBusiness: (name: string) => Promise<boolean>;
	/** An invited person replaces the temporary password with their own and accepts the rules. Resolves false when refused. */
	activateAccount: (password: string) => Promise<boolean>;
	signOut: () => Promise<void>;
	/** Used when the server sends back the person afresh, such as after a refresh. */
	setSessionFromUser: (user: IApiUser) => void;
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

let pendingPermissionsRequest: Promise<void> | null = null;

export const useAuthStore = create<IAuthStore>((set, get) => {
	/** Keeps the tokens and makes the answer's person the signed-in one. */
	async function startSession(answer: ISignInAnswer) {
		await setTokens({ token: answer.token, refreshToken: answer.refreshToken });
		set({
			isAuthenticated: true,
			session: buildSession(answer.user),
			hasLoadedPermissions: true,
		});
		void saveUser(answer.user).catch(() => {});
		// Remembered so the next visit offers this account. Not remembering never blocks signing in.
		void saveLastSignIn({
			email: answer.user.email,
			name: answer.user.name,
			lastUsedAtDate: new Date().toISOString(),
		}).catch(() => {});
		void applyThemeForUser(answer.user.email);
	}

	return {
		isAuthenticated: false,
		session: null,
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
				return 'signedIn';
			} catch (error) {
				if (
					error instanceof ApiError &&
					error.statusCode === 403 &&
					error.message.startsWith('Verify your email first')
				) {
					return 'unverified';
				}
				useAlertStore.getState().showError(error, 'Could not sign in.');
				return 'failed';
			}
		},
		register: async (values) => {
			try {
				await sendHttpRequest({
					url: '/auth/register',
					method: 'POST',
					data: values,
					isPublic: true,
				});
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not create the account.');
				return false;
			}
		},
		verifyEmail: async (email, verificationCode) => {
			try {
				const { data } = await sendHttpRequest<ISignInAnswer>({
					url: '/auth/verify-email',
					method: 'POST',
					data: { email, verificationCode },
					isPublic: true,
				});
				await startSession(data!);
				return true;
			} catch (error) {
				useAlertStore.getState().showError(error, 'Could not verify the code.');
				return false;
			}
		},
		resendVerification: async (email) => {
			try {
				await sendHttpRequest({
					url: '/auth/resend-verification',
					method: 'POST',
					data: { email },
					isPublic: true,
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
		createBusiness: async (name) => {
			try {
				const { data } = await sendHttpRequest<{ user: IApiUser }>({
					url: '/businesses',
					method: 'POST',
					data: { name },
				});
				set({ session: buildSession(data!.user) });
				void saveUser(data!.user).catch(() => {});
				return true;
			} catch (error) {
				useAlertStore
					.getState()
					.showError(error, 'Could not create the business.');
				return false;
			}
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
			set({
				isAuthenticated: false,
				session: null,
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
		setSessionFromUser: (user) => {
			set({ isAuthenticated: true, session: buildSession(user) });
			void saveUser(user).catch(() => {});
			void applyThemeForUser(user.email);
		},
		restoreAuthentication: async () => {
			const savedTokens = await loadSavedTokens();
			const savedUser = savedTokens
				? await getUser<IApiUser>().catch(() => null)
				: null;
			if (!savedTokens) return;
			if (!savedUser) {
				// A session saved before the person was kept alongside it: ask the server who this is.
				await refreshTokens();
				return;
			}
			set({ isAuthenticated: true, session: buildSession(savedUser) });
			void applyThemeForUser(savedUser.email);
			void get().loadPermissions();
		},
		loadPermissions: (force = false) => {
			if (!force && get().hasLoadedPermissions) return Promise.resolve();
			// Restoring the session and a route guard can both ask at once; they share one request.
			pendingPermissionsRequest ??= (async () => {
				try {
					const { data } = await sendHttpRequest<{ user: IApiUser }>({
						url: '/users/me',
					});
					if (data?.user && get().isAuthenticated) {
						set({ session: buildSession(data.user) });
						void saveUser(data.user).catch(() => {});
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
	onRefreshed: (user) => useAuthStore.getState().setSessionFromUser(user),
	onExpired: () =>
		useAuthStore.setState({
			isAuthenticated: false,
			session: null,
			hasLoadedPermissions: false,
		}),
});

export interface ISession {
	name: string;
	department: string;
	jobTitle: string;
	/** Still on the temporary password from the invitation: must set their own before using the app. */
	isInvited: boolean;
	firstName: string;
	initials: string;
	email: string;
	isOwner: boolean;
	hasBusiness: boolean;
	roleIds: string[];
	permissions: UserPermission[];
}

function buildSession(user: IApiUser): ISession {
	const parts = user.name.split(' ');
	return {
		name: user.name,
		department: user.department,
		jobTitle: user.jobTitle,
		isInvited: user.status === 'Invited',
		firstName: parts[0] ?? user.name,
		initials: parts
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase(),
		email: user.email,
		isOwner: user.isOwner,
		hasBusiness: user.hasBusiness,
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
			firstName: '',
			initials: '',
			email: '',
			isOwner: false,
			hasBusiness: false,
			roleIds: [],
			permissions: [],
		}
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
