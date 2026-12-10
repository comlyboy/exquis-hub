import { create } from 'zustand';

import {
	listenToSession,
	loadSavedTokens,
	refreshTokens,
	setTokens,
	type IApiUser,
} from '@/api/api-client';
import { authApi } from '@/api/auth.api';
import {
	DefinedUserPermissionsArray,
	type UserPermission,
} from '@/data/permissions';
import { applyThemeForUser } from '@/store/theme.store';

interface IAuthStore {
	/** True while someone is signed in. Set from the server's answer, never assumed. */
	isAuthenticated: boolean;
	session: ISession | null;
	/** Throws an `ApiError` with the server's message when the sign-in is refused. */
	signIn: (email: string, password: string) => Promise<void>;
	/** Finishes setting up the company: the emailed code activates the owner and signs them in. */
	verifyEmail: (email: string, verificationCode: string) => Promise<void>;
	signOut: () => Promise<void>;
	/** Used when the server sends back the person afresh, such as after a refresh. */
	setSessionFromUser: (user: IApiUser) => void;
}

export const useAuthStore = create<IAuthStore>((set) => ({
	isAuthenticated: false,
	session: null,
	signIn: async (email, password) => {
		const { data } = await authApi.signIn(email, password);
		await setTokens({ token: data!.token, refreshToken: data!.refreshToken });
		set({ isAuthenticated: true, session: buildSession(data!.user) });
		void applyThemeForUser(data!.user.email);
	},
	verifyEmail: async (email, verificationCode) => {
		const { data } = await authApi.verifyEmail(email, verificationCode);
		await setTokens({ token: data!.token, refreshToken: data!.refreshToken });
		set({ isAuthenticated: true, session: buildSession(data!.user) });
		void applyThemeForUser(data!.user.email);
	},
	signOut: async () => {
		const savedTokens = await loadSavedTokens();
		// Signed out here at once, whatever the network does. The call only retires the refresh token over there, so
		// it runs in the background and a slow or failed answer never keeps the person on the page.
		set({ isAuthenticated: false, session: null });
		await setTokens(null);
		if (savedTokens) {
			void authApi
				.signOut(savedTokens.refreshToken)
				.catch((error) => console.warn('Sign out not recorded', error));
		}
	},
	setSessionFromUser: (user) => {
		set({ isAuthenticated: true, session: buildSession(user) });
		void applyThemeForUser(user.email);
	},
}));

// A refresh keeps the session in step with the server: a role edited elsewhere reaches this tab here.
listenToSession({
	onRefreshed: (user) => useAuthStore.getState().setSessionFromUser(user),
	onExpired: () =>
		useAuthStore.setState({ isAuthenticated: false, session: null }),
});

/**
 * Development only: `VITE_BYPASS_AUTH=true` in `.env.local` signs in a pretend admin with every permission, so pages
 * can be opened without the server. It is compiled out of production builds (`import.meta.env.DEV`), and calls to
 * the server still fail, since there is no real token.
 */
const isAuthBypassed =
	import.meta.env.DEV && import.meta.env.VITE_BYPASS_AUTH === 'true';

/** Await this before the app renders, so route guards know whether someone is signed in. */
export async function initSession() {
	if (isAuthBypassed) {
		useAuthStore.getState().setSessionFromUser({
			id: 'bypass',
			email: 'cornelius.okeke@exquisappfactory.com',
			name: 'Cornelius Okeke',
			department: 'Management',
			jobTitle: 'Administrator',
			roleIds: ['super-admin'],
			isOwner: true,
			permissions: DefinedUserPermissionsArray(),
		});
		return;
	}
	const savedTokens = await loadSavedTokens();
	if (savedTokens) await refreshTokens();
}

export interface ISession {
	name: string;
	firstName: string;
	initials: string;
	email: string;
	isOwner: boolean;
	roleIds: string[];
	permissions: UserPermission[];
}

function buildSession(user: IApiUser): ISession {
	const parts = user.name.split(' ');
	return {
		name: user.name,
		firstName: parts[0] ?? user.name,
		initials: parts
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase(),
		email: user.email,
		isOwner: user.isOwner,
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
			firstName: '',
			initials: '',
			email: '',
			isOwner: false,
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
