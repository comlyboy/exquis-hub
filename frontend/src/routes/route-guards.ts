import { redirect } from 'react-router';

import { type UserPermission } from '@/data/permissions';
import { getSession, hasPermission } from '@/store/auth.store';

/** Guards every signed-in route. */
export function requireAuthLoader() {
	return getSession() ? null : redirect('/login');
}

/** A route needs one of these permissions; anyone else goes home. */
export function requirePermissionLoader(requiredPermissions: UserPermission[]) {
	return () => {
		const session = getSession();
		if (!session) return redirect('/login');
		return hasPermission(session, requiredPermissions) ? null : redirect('/');
	};
}
