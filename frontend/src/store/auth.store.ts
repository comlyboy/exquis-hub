import { create } from 'zustand';

import { type UserPermission } from '@/data/permissions';
import {
	clearSession,
	getSignedInEmail,
	saveSignedInEmail,
} from '@/database/auth.db';
import { useRolesStore } from '@/store/roles.store';
import { useUsersStore } from '@/store/users.store';

interface IAuthStore {
	email: string | null;
	/** Returns why sign-in was refused, or null when it worked. */
	signIn: (email: string) => string | null;
	signOut: () => void;
}

/** No server yet: a known, active account signs in with any password. */
export const useAuthStore = create<IAuthStore>((set) => ({
	email: null,
	signIn: (email) => {
		const address = email.trim().toLowerCase();
		const user = useUsersStore
			.getState()
			.users.find((item) => item.email === address);
		if (!user) return 'There is no account with this email.';
		if (user.status === 'Suspended') return 'This account is suspended.';
		set({ email: address });
		saveSignedInEmail(address).catch((error) =>
			console.warn('Session not saved', error),
		);
		return null;
	},
	signOut: () => {
		set({ email: null });
		clearSession().catch((error) => console.warn('Session not cleared', error));
	},
}));

/** Await this before the app renders, so route guards know who is signed in. */
export async function initSession() {
	try {
		const email = await getSignedInEmail();
		if (email) useAuthStore.setState({ email });
	} catch (error) {
		console.warn('Saved session not read', error);
	}
}

export interface ISession {
	name: string;
	firstName: string;
	initials: string;
	email: string;
	isOwner: boolean;
	permissions: UserPermission[];
}

function buildSession(email: string | null): ISession | null {
	const user = useUsersStore
		.getState()
		.users.find((item) => item.email === email);
	if (!user) return null;
	const held = useRolesStore
		.getState()
		.roles.filter((role) => user.roleIds.includes(role.id));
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
		isOwner: held.some((role) => role.isOwner),
		permissions: [...new Set(held.flatMap((role) => role.permissions))],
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

/** The signed-in person. Re-renders when their account or roles change. */
export function useSession() {
	const email = useAuthStore((state) => state.email);
	useUsersStore((state) => state.users);
	useRolesStore((state) => state.roles);
	return buildSession(email);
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
	return buildSession(useAuthStore.getState().email);
}
