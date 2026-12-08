export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface IUser {
	email: string;
	name: string;
	department: string;
	/** A person may hold several roles; their permissions add up. */
	roleIds: string[];
	status: UserStatus;
}

export const departments = [
	'Design',
	'Engineering',
	'Operations',
	'Product',
	'Finance',
];

export const dummyUsers: IUser[] = [
	{
		name: 'Ada Okafor',
		email: 'ada@exquisappfactory.com',
		department: 'Design',
		roleIds: ['company-admin', 'manager'],
		status: 'Active',
	},
	{
		name: 'Grace Ibe',
		email: 'grace@exquisappfactory.com',
		department: 'Operations',
		roleIds: ['hr'],
		status: 'Active',
	},
	{
		name: 'Mary Eze',
		email: 'mary@exquisappfactory.com',
		department: 'Operations',
		roleIds: ['it-support'],
		status: 'Active',
	},
	{
		name: 'David Kalu',
		email: 'david@exquisappfactory.com',
		department: 'Finance',
		roleIds: ['accountant'],
		status: 'Active',
	},
	{
		name: 'Femi Ade',
		email: 'femi@exquisappfactory.com',
		department: 'Design',
		roleIds: ['employee'],
		status: 'Active',
	},
	{
		name: 'Ngozi Ali',
		email: 'ngozi@exquisappfactory.com',
		department: 'Design',
		roleIds: ['employee'],
		status: 'Invited',
	},
	{
		name: 'Peter Ekpo',
		email: 'peter@exquisappfactory.com',
		department: 'Product',
		roleIds: ['employee'],
		status: 'Suspended',
	},
];
