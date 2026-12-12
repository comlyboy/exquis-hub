import {
	DefinedUserPermissions,
	type UserPermissionType as UserPermission,
} from '../../../server/src/constant/permissions';

// The server owns the list of permissions, so a permission can never exist on one side only.
export {
	DefinedUserPermissions,
	DefinedUserPermissionsArray,
	// The server renamed it `UserPermissionType`; the frontend keeps reading it as `UserPermission`.
	type UserPermissionType as UserPermission,
} from '../../../server/src/constant/permissions';

export interface IPermissionGroup {
	label: string;
	permissions: { key: UserPermission; label: string; description: string }[];
}

const {
	ticket,
	chat,
	eoh,
	knowledge,
	directory,
	access,
	learning,
	leave,
	onboarding,
	expense,
	asset,
	subscription,
	user,
	role,
} = DefinedUserPermissions;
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
				'See and work on the tickets they send or receive. A ticket is only ever visible to its two people.',
			),
			item(ticket.add, 'Raise tickets', 'Create a ticket for a colleague.'),
			item(
				access.view,
				'See their own access',
				'See the access they hold and keep their tool usernames.',
			),
			item(
				access.grant,
				'Grant and remove access',
				'Give people access to company tools, and take it away. Everything is logged.',
			),
			item(
				access.grantSelf,
				'Change their own access',
				'Grant or remove access for themselves. Only admins should have this.',
			),
			item(
				access.connectTool,
				'Connect tools',
				'Add the keys that let the hub change access in GitHub and AWS.',
			),
			item(
				access.readAudit,
				'Read the access log',
				'See who changed whose access, when and whether it worked.',
			),
		],
	},
	{
		label: 'Team',
		permissions: [
			item(
				chat.use,
				'Use chat',
				'Message colleagues one to one or in groups of up to 50.',
			),
			item(
				directory.view,
				'See the people directory',
				'Look up colleagues, their titles and teams.',
			),
		],
	},
	{
		label: 'Knowledge',
		permissions: [
			item(
				knowledge.view,
				'Read the knowledge base',
				'Read guides and instructions meant for their roles.',
			),
			item(
				knowledge.add,
				'Write articles',
				'Write and edit articles as drafts.',
			),
			item(
				knowledge.publish,
				'Publish articles',
				'Publish and unpublish articles, and see every draft.',
			),
		],
	},
	{
		label: 'EOH',
		permissions: [
			item(
				eoh.use,
				'Use EOH',
				'Keep their own resume and check it against a job description.',
			),
			item(
				eoh.manage,
				"Manage everyone's resumes",
				"Add, edit and remove anyone's resume, and match people to a job.",
			),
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
				"Approve or reject leave for the people who report to them. With 'See everyone's leave', for anyone.",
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
		label: 'Subscriptions',
		permissions: [
			item(
				subscription.view,
				'See subscriptions',
				'See company subscriptions, what they cost, and who holds a seat.',
			),
			item(
				subscription.add,
				'Add subscriptions',
				'Record a new subscription or bill.',
			),
			item(
				subscription.edit,
				'Edit subscriptions',
				'Change plans and costs, log monthly charges, and cancel.',
			),
			item(
				subscription.assignSeat,
				'Assign seats',
				'Give a seat to a person or take it back.',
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
