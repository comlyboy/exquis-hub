import { SetMetadata } from '@nestjs/common';

import { type UserPermission } from '../constant/index.js';

export const PERMISSIONS_KEY = 'permissions';
/** Any one of the listed permissions opens the route. Use with `PermissionGuard`. */
export const RequiredPermissions = (...permissions: UserPermission[]) =>
	SetMetadata(PERMISSIONS_KEY, permissions);

export const ALLOW_INVITED_KEY = 'allowInvited';
/**
 * A person who signed in with the temporary password from their invitation may only set their own password until
 * they have. Mark the few routes that do that, and nothing else, with this.
 */
export const AllowInvited = () => SetMetadata(ALLOW_INVITED_KEY, true);
