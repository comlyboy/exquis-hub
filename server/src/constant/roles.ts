import {
	DefinedUserPermissions,
	DefinedUserPermissionsArray,
	type UserPermission,
} from './permissions.js';

export interface IRole {
	id: string;
	name: string;
	description: string;
	permissions: UserPermission[];
	/** Only in the frontend's sample data: on the server the owner is a kind of user, and no role is an owner role. */
	isOwner?: boolean;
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

/** What everyone needs for their own requests. */
const everyday: UserPermission[] = [
	ticket.view,
	ticket.add,
	chat.use,
	eoh.use,
	knowledge.view,
	directory.view,
	access.view,
	learning.view,
	leave.view,
	leave.add,
	expense.view,
	expense.add,
	asset.view,
];

/** The roles every environment starts with. The server seeds them; admins can add more. */
export const defaultRoles: IRole[] = [
	{
		id: 'super-admin',
		name: 'Super admin',
		description: 'Full control of the platform.',
		permissions: DefinedUserPermissionsArray(),
		isOwner: true,
	},
	{
		id: 'company-admin',
		name: 'Company admin',
		description: 'Runs the company workspace.',
		permissions: DefinedUserPermissionsArray(),
	},
	{
		id: 'hr',
		name: 'HR',
		description: 'Leave, onboarding and assigning courses.',
		permissions: [
			...everyday,
			leave.viewAll,
			leave.approve,
			onboarding.view,
			eoh.manage,
			learning.assign,
			user.view,
			knowledge.add,
			knowledge.publish,
		],
	},
	{
		id: 'accountant',
		name: 'Accountant',
		description: 'Expense claims and payments.',
		permissions: [
			...everyday,
			expense.viewAll,
			expense.approve,
			expense.pay,
			expense.export,
			subscription.view,
			subscription.add,
			subscription.edit,
			subscription.assignSeat,
		],
	},
	{
		id: 'it-support',
		name: 'IT support',
		description: 'Company equipment.',
		permissions: [
			...everyday,
			asset.viewAll,
			asset.add,
			asset.return,
			subscription.view,
			subscription.assignSeat,
			knowledge.add,
			knowledge.publish,
		],
	},
	{
		id: 'manager',
		name: 'Manager',
		description:
			"Approves their team's leave, and expenses and learning plans.",
		permissions: [
			...everyday,
			leave.approve,
			expense.viewAll,
			expense.approve,
			learning.approvePlan,
			user.view,
			role.view,
		],
	},
	{
		id: 'grantor',
		name: 'Grantor',
		description:
			'Gives other people access to company tools and takes it away. Cannot change their own.',
		permissions: [...everyday, access.grant],
	},
	{
		id: 'employee',
		name: 'Member',
		description: 'Tickets, chat and their own requests and learning.',
		permissions: everyday,
	},
];
