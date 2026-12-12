import { redirect } from 'react-router';

import {
	DefinedUserPermissions,
	type UserPermission,
} from '@/data/permissions';
import {
	getSession,
	hasPermission,
	useAuthStore,
	type ISession,
} from '@/store/auth.store';

// The router starts running loaders as soon as it is created, so every guard waits for the saved
// session itself instead of assuming it has already been read.
let sessionRestoration: Promise<void> | null = null;

async function restoredSession() {
	sessionRestoration ??= useAuthStore.getState().restoreAuthentication();
	await sessionRestoration;
	return useAuthStore.getState().isAuthenticated ? getSession() : null;
}

/** Where someone who is signed in belongs: finishing their invitation, creating their business, or home. */
export function landingPathFor(session: ISession) {
	if (session.isInvited) return '/activate';
	return session.hasBusiness ? '/' : '/create-business';
}

/** The sign-in page sends anyone already signed in on to where they belong. */
export async function redirectIfSignedInLoader() {
	const session = await restoredSession();
	if (!session) return null;
	return redirect(landingPathFor(session));
}

/** Guards every signed-in route. Someone still on a temporary password, or without a business, can reach nothing else. */
export async function requireAuthLoader() {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	const landingPath = landingPathFor(session);
	return landingPath === '/' ? null : redirect(landingPath);
}

/** Only for an invited person who has not yet set their own password. */
export async function requireInvitedLoader() {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	return session.isInvited ? null : redirect(landingPathFor(session));
}

/** Only for someone signed in who still has to create their business. */
export async function requireNoBusinessLoader() {
	const session = await restoredSession();
	if (!session) return redirect('/login');
	if (session.isInvited) return redirect('/activate');
	return session.hasBusiness ? redirect('/') : null;
}

/** A route needs one of these permissions; anyone else goes home. */
export function requirePermissionLoader(requiredPermissions: UserPermission[]) {
	return async () => {
		const session = await restoredSession();
		if (!session) return redirect('/login');
		if (session.isInvited) return redirect('/activate');
		if (!session.hasBusiness) return redirect('/create-business');
		// The saved person may be out of date. Wait for the server's word once, rather than turn anyone away on it.
		const { hasLoadedPermissions, loadPermissions } = useAuthStore.getState();
		if (!session.isOwner && !hasLoadedPermissions) await loadPermissions();
		return hasPermission(getSession(), requiredPermissions)
			? null
			: redirect('/');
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
	if (session.isInvited) return redirect('/activate');
	if (!session.hasBusiness) return redirect('/create-business');
	const isOwner = params.email === session.email;
	return isOwner || hasPermission(session, [DefinedUserPermissions.eoh.manage])
		? null
		: redirect('/eoh');
}
