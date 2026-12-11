import { redirect } from 'react-router';

import {
	DefinedUserPermissions,
	type UserPermission,
} from '@/data/permissions';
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

/** The sign-in page sends anyone already signed in on: home, or to create their business if they have none yet. */
export async function redirectIfSignedInLoader() {
	const session = await restoredSession();
	if (!session) return null;
	return redirect(session.hasBusiness ? '/' : '/create-business');
}

/** Guards every signed-in route. An owner who has not created their business yet can reach nothing else. */
export async function requireAuthLoader() {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	return session.hasBusiness ? null : redirect('/create-business');
}

/** Only for someone signed in who still has to create their business. */
export async function requireNoBusinessLoader() {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	return session.hasBusiness ? redirect('/') : null;
}

/** A route needs one of these permissions; anyone else goes home. */
export function requirePermissionLoader(requiredPermissions: UserPermission[]) {
	return async () => {
		const session = await restoredSession();
		if (!session) return redirect('/login');
		if (!session.hasBusiness) return redirect('/create-business');
		return hasPermission(session, requiredPermissions) ? null : redirect('/');
	};
}

/** A resume may be changed by whoever manages resumes, and by its owner. Anyone else goes back to the list. */
export async function requireResumeAccessLoader({
	params,
}: {
	params: { email?: string };
}) {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	if (!session.hasBusiness) return redirect('/create-business');
	const isOwner = params.email === session.email;
	return isOwner || hasPermission(session, [DefinedUserPermissions.eoh.manage])
		? null
		: redirect('/eoh');
}
