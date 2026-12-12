import { SetMetadata } from '@nestjs/common';

import { type UserPermissionType } from '../constant/index.js';

export const PERMISSIONS_KEY = 'permissions';

/** Any one of the listed permissions opens the route. Use with `PermissionGuard`. */
export const RequiredPermissions = (...permissions: UserPermissionType[]) =>
	SetMetadata(PERMISSIONS_KEY, permissions);
