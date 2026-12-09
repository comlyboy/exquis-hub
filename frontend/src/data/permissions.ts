/**
 * Every permission a role can grant. Kept free of imports so the server can own this file once it has
 * endpoints, as Workinance does, with the frontend re-exporting it.
 */
export const DefinedUserPermissions = {
	ticket: {
		view: 'ticket:view',
		viewAll: 'ticket:view-all',
		add: 'ticket:add',
		assign: 'ticket:assign',
		resolve: 'ticket:resolve',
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
export type UserPermission = {
	[
		Group in keyof typeof DefinedUserPermissions
	]: (typeof DefinedUserPermissions)[Group][keyof (typeof DefinedUserPermissions)[Group]];
}[keyof typeof DefinedUserPermissions];

export function DefinedUserPermissionsArray(): UserPermission[] {
	return Object.values(DefinedUserPermissions).flatMap(
		(group) => Object.values(group) as UserPermission[],
	);
}

export interface IPermissionGroup {
	label: string;
	permissions: { key: UserPermission; label: string; description: string }[];
}

const { ticket, learning, leave, onboarding, expense, asset, user, role } =
	DefinedUserPermissions;
const item = (key: UserPermission, label: string, description: string) => ({
	key,
	label,
	description,
});

/** The words people read on the role screens. Every permission needs a description. */
export const permissionCatalog: IPermissionGroup[] = [
	{
		label: 'Help desk',
		permissions: [
			item(
				ticket.view,
				'Open the help desk',
				'See the tickets they raised themselves.',
			),
			item(ticket.viewAll, 'See every ticket', 'See tickets raised by anyone.'),
			item(ticket.add, 'Raise tickets', 'Create a new ticket.'),
			item(ticket.assign, 'Assign tickets', 'Give a ticket to a technician.'),
			item(ticket.resolve, 'Resolve tickets', 'Mark a ticket resolved.'),
		],
	},
	{
		label: 'Upskill',
		permissions: [
			item(
				learning.view,
				'Use Upskill',
				'Take the skill interview, keep a learning plan, check in and complete assigned courses.',
			),
			item(
				learning.approvePlan,
				"Approve the team's plans",
				'Follow direct reports and approve or send back their plans.',
			),
			item(
				learning.assign,
				'Assign courses',
				'Assign courses to anyone and track how they are going.',
			),
			item(
				learning.viewAll,
				'See all learning',
				"See everyone's plans and check-ins.",
			),
		],
	},
	{
		label: 'Leave',
		permissions: [
			item(leave.view, 'Open HR', 'See their own leave requests.'),
			item(
				leave.viewAll,
				"See everyone's leave",
				'See leave requested by anyone.',
			),
			item(leave.add, 'Request leave', 'Send a leave request.'),
			item(
				leave.approve,
				'Approve leave',
				"Approve or reject other people's leave.",
			),
		],
	},
	{
		label: 'Onboarding',
		permissions: [
			item(
				onboarding.view,
				'View onboarding',
				'See new starters and their checklists.',
			),
		],
	},
	{
		label: 'Expenses',
		permissions: [
			item(expense.view, 'Open expenses', 'See their own claims.'),
			item(expense.viewAll, 'See every claim', 'See claims made by anyone.'),
			item(expense.add, 'Claim expenses', 'Submit a new claim.'),
			item(
				expense.approve,
				'Approve claims',
				"Approve or reject other people's claims.",
			),
			item(
				expense.pay,
				'Mark claims paid',
				'Record that an approved claim has been paid.',
			),
			item(
				expense.export,
				'Export claims',
				'Download claims for the accounts.',
			),
		],
	},
	{
		label: 'Assets',
		permissions: [
			item(asset.view, 'Open assets', 'See the equipment assigned to them.'),
			item(
				asset.viewAll,
				'See every asset',
				'See all equipment and who holds it.',
			),
			item(asset.add, 'Add assets', 'Record new equipment.'),
			item(
				asset.return,
				'Take back assets',
				'Record that equipment has been returned.',
			),
		],
	},
	{
		label: 'Users',
		permissions: [
			item(user.view, 'View people', 'See accounts, departments and status.'),
			item(user.add, 'Invite people', 'Create a new account.'),
			item(
				user.assignRole,
				'Give out roles',
				'Change which roles a person holds.',
			),
			item(
				user.setManager,
				'Set reporting managers',
				'Choose who each person reports to.',
			),
			item(
				user.deactivate,
				'Deactivate accounts',
				'Switch an account off and on again.',
			),
		],
	},
	{
		label: 'Roles',
		permissions: [
			item(role.view, 'View roles', 'See the roles and what each one allows.'),
			item(role.add, 'Add roles', 'Create a role and choose its permissions.'),
			item(
				role.edit,
				'Edit roles',
				'Change a role. It applies to everyone who has it.',
			),
			item(role.delete, 'Delete roles', 'Remove a role that nobody holds.'),
		],
	},
];
