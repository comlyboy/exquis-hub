import { redirect } from 'react-router';

import { type UserPermission } from '@/data/permissions';
import {
	getSession,
	hasPermission,
	initSession,
	useAuthStore,
} from '@/store/auth.store';

// The router starts running loaders as soon as it is created, so every guard waits for the saved
// session itself instead of assuming it has already been read.
let sessionRestoration: Promise<void> | null = null;

async function restoredSession() {
	sessionRestoration ??= initSession();
	await sessionRestoration;
	return useAuthStore.getState().isAuthenticated ? getSession() : null;
}

/** The sign-in page sends anyone already signed in straight home. */
export async function redirectIfSignedInLoader() {
	return (await restoredSession()) ? redirect('/') : null;
}

/** Guards every signed-in route. */
export async function requireAuthLoader() {
	return (await restoredSession()) ? null : redirect('/login');
}

/** A route needs one of these permissions; anyone else goes home. */
export function requirePermissionLoader(requiredPermissions: UserPermission[]) {
	return async () => {
		const session = await restoredSession();
		if (!session) return redirect('/login');
		return hasPermission(session, requiredPermissions) ? null : redirect('/');
	};
}
