import {
	ForbiddenException,
	Injectable,
	UnauthorizedException,
	type CanActivate,
	type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { type Request } from 'express';

import { ResponseMessageEnum } from '../constant/index.js';
import {
	UserStatusEnum,
	type ICurrentUser,
} from '../core/users/entities/user.interface.js';
import {
	ALLOW_INVITED_KEY,
	PERMISSIONS_KEY,
} from '../decorator/permission.decorator.js';

/**
 * Lets a request through when the signed-in person holds at least one of the route's required permissions.
 * The frontend hides what a person may not use, but only this check protects the data.
 */
@Injectable()
export class PermissionGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext) {
		const requiredPermissions =
			this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
				context.getHandler(),
				context.getClass(),
			]) ?? [];
		const currentUser = context.switchToHttp().getRequest<Request>().user as
			ICurrentUser | undefined;
		if (!currentUser) {
			throw new UnauthorizedException(ResponseMessageEnum.NO_USER_EXIST);
		}
		// Someone still on the temporary password has to set their own first, whatever their roles allow.
		const isAllowedWhileInvited = this.reflector.getAllAndOverride<boolean>(
			ALLOW_INVITED_KEY,
			[context.getHandler(), context.getClass()],
		);
		if (
			currentUser.status === UserStatusEnum.INVITED &&
			!isAllowedWhileInvited
		) {
			throw new ForbiddenException(ResponseMessageEnum.ACTIVATION_REQUIRED);
		}
		if (currentUser.isOwner || !requiredPermissions.length) return true;
		const isAllowed = requiredPermissions.some((permission) =>
			currentUser.permissions.includes(permission as never),
		);
		if (!isAllowed) {
			throw new ForbiddenException(ResponseMessageEnum.ROLE_MISMACHED);
		}
		return true;
	}
}
