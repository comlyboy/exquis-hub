/**
 * Every permission a role can grant: the single source of truth for the server and the frontend. The frontend
 * re-exports this file (frontend/src/data/permissions.ts), so it must stay free of imports and server-only code.
 */
export const DefinedUserPermissions = {
	ticket: { view: 'ticket:view', add: 'ticket:add' },
	chat: { use: 'chat:use' },
	eoh: { use: 'eoh:view', manage: 'eoh:manage' },
	knowledge: {
		view: 'knowledge:view',
		add: 'knowledge:add',
		publish: 'knowledge:publish',
	},
	directory: { view: 'directory:view' },
	access: {
		view: 'access:view',
		grant: 'access:grant',
		grantSelf: 'access:grant-self',
		connectTool: 'access:connect-tool',
		readAudit: 'access:read-audit',
	},
	learning: {
		view: 'learning:view',
		approvePlan: 'learning:approve-plan',
		assign: 'learning:assign',
		viewAll: 'learning:view-all',
	},
	leave: {
		view: 'leave:view',
		viewAll: 'leave:view-all',
		add: 'leave:add',
		approve: 'leave:approve',
	},
	onboarding: { view: 'onboarding:view' },
	expense: {
		view: 'expense:view',
		viewAll: 'expense:view-all',
		add: 'expense:add',
		approve: 'expense:approve',
		pay: 'expense:pay',
		export: 'expense:export',
	},
	asset: {
		view: 'asset:view',
		viewAll: 'asset:view-all',
		add: 'asset:add',
		return: 'asset:return',
	},
	subscription: {
		view: 'subscription:view',
		add: 'subscription:add',
		edit: 'subscription:edit',
		assignSeat: 'subscription:assign-seat',
	},
	user: {
		view: 'user:view',
		add: 'user:add',
		assignRole: 'user:assign-role',
		setManager: 'user:set-manager',
		deactivate: 'user:deactivate',
	},
	role: {
		view: 'role:view',
		add: 'role:add',
		edit: 'role:edit',
		delete: 'role:delete',
	},
} as const;

/** One permission, such as `'ticket:view'`. */
export type UserPermissionType = {
	[
		Group in keyof typeof DefinedUserPermissions
	]: (typeof DefinedUserPermissions)[Group][keyof (typeof DefinedUserPermissions)[Group]];
}[keyof typeof DefinedUserPermissions];

export function DefinedUserPermissionsArray(): UserPermissionType[] {
	return Object.values(DefinedUserPermissions).flatMap(
		(group) => Object.values(group) as UserPermissionType[],
	);
}
