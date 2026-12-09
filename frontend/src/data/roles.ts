import {
	DefinedUserPermissions,
	DefinedUserPermissionsArray,
	type UserPermission,
} from '@/data/permissions';

export interface IRole {
	id: string;
	name: string;
	description: string;
	permissions: UserPermission[];
	/** Holds every permission, whatever is stored, and cannot be changed. */
	isOwner?: boolean;
}

const { ticket, learning, leave, onboarding, expense, asset, user, role } =
	DefinedUserPermissions;

/** What everyone needs for their own requests. */
const everyday: UserPermission[] = [
	ticket.view,
	ticket.add,
	learning.view,
	leave.view,
	leave.add,
	expense.view,
	expense.add,
	asset.view,
];

export const dummyRoles: IRole[] = [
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
			learning.assign,
			user.view,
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
		],
	},
	{
		id: 'it-support',
		name: 'IT support',
		description: 'The help desk queue and company equipment.',
		permissions: [
			...everyday,
			ticket.viewAll,
			ticket.assign,
			ticket.resolve,
			asset.viewAll,
			asset.add,
			asset.return,
		],
	},
	{
		id: 'manager',
		name: 'Manager',
		description: 'Leave, expenses and their team\'s learning plans.',
		permissions: [
			...everyday,
			leave.viewAll,
			leave.approve,
			onboarding.view,
			expense.viewAll,
			expense.approve,
			learning.approvePlan,
			user.view,
			role.view,
		],
	},
	{
		id: 'employee',
		name: 'Employee',
		description: 'Their own requests and learning.',
		permissions: everyday,
	},
];
