import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
	ALLOW_INVITED_KEY,
	PERMISSIONS_KEY,
} from '../decorator/permission.decorator.js';
import { PermissionGuard } from './permission.guard.js';

function contextFor(user: unknown, required: string[], allowInvited = false) {
	const reflector = {
		getAllAndOverride: (key: string) =>
			key === PERMISSIONS_KEY
				? required
				: key === ALLOW_INVITED_KEY
					? allowInvited
					: undefined,
	};
	const guard = new PermissionGuard(reflector as unknown as Reflector);
	const context = {
		getHandler: () => undefined,
		getClass: () => undefined,
		switchToHttp: () => ({ getRequest: () => ({ user }) }),
	};
	return { guard, context: context as never };
}

describe('PermissionGuard', () => {
	it('lets through someone holding any one of the permissions', () => {
		const { guard, context } = contextFor(
			{ isOwner: false, permissions: ['leave:view'] },
			['user:add', 'leave:view'],
		);
		expect(guard.canActivate(context)).toBe(true);
	});

	it('refuses someone without any of them', () => {
		const { guard, context } = contextFor(
			{ isOwner: false, permissions: ['leave:view'] },
			['user:add'],
		);
		expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
	});

	it('lets an owner through', () => {
		const { guard, context } = contextFor({ isOwner: true, permissions: [] }, [
			'user:add',
		]);
		expect(guard.canActivate(context)).toBe(true);
	});

	it('refuses a request with no signed in person', () => {
		const { guard, context } = contextFor(undefined, ['user:add']);
		expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
	});

	it('keeps someone on the temporary password to the routes that let them set their own', () => {
		const invited = { isOwner: true, status: 'Invited', permissions: [] };
		const blocked = contextFor(invited, []);
		expect(() => blocked.guard.canActivate(blocked.context)).toThrow(
			ForbiddenException,
		);
		const allowed = contextFor(invited, [], true);
		expect(allowed.guard.canActivate(allowed.context)).toBe(true);
	});
});
