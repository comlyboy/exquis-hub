import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PERMISSIONS_KEY } from '../decorator/permission.decorator.js';
import { PermissionGuard } from './permission.guard.js';

function contextFor(user: unknown, required: string[]) {
	const reflector = {
		getAllAndOverride: (key: string) =>
			key === PERMISSIONS_KEY ? required : undefined,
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
});
