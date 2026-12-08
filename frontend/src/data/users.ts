export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface IUser {
	email: string;
	name: string;
	department: string;
	role: string;
	status: UserStatus;
}

export const departments = [
	'Design',
	'Engineering',
	'Operations',
	'Product',
	'Finance',
];

export const roles = [
	'Super admin',
	'Company admin',
	'HR',
	'Accountant',
	'IT support',
	'Manager',
	'Employee',
];

export const managedModules = [
	'Help desk',
	'Courses',
	'HR',
	'Expenses',
	'Assets',
	'Users and roles',
];

/** Which roles see and act on everyone's records in each module. */
export const dummyModuleRoles: Record<string, string[]> = {
	'Help desk': ['Super admin', 'Company admin', 'IT support'],
	Courses: ['Super admin', 'Company admin', 'HR'],
	HR: ['Super admin', 'Company admin', 'HR'],
	Expenses: ['Super admin', 'Company admin', 'Accountant'],
	Assets: ['Super admin', 'Company admin', 'IT support'],
	'Users and roles': ['Super admin', 'Company admin'],
};

export const dummyUsers: IUser[] = [
	{
		name: 'Grace Ibe',
		email: 'grace@exquisappfactory.com',
		department: 'Operations',
		role: 'Company admin',
		status: 'Active',
	},
	{
		name: 'Mary Eze',
		email: 'mary@exquisappfactory.com',
		department: 'Operations',
		role: 'IT support',
		status: 'Active',
	},
	{
		name: 'Ada Okafor',
		email: 'ada@exquisappfactory.com',
		department: 'Design',
		role: 'Manager',
		status: 'Active',
	},
	{
		name: 'Ngozi Ali',
		email: 'ngozi@exquisappfactory.com',
		department: 'Design',
		role: 'Employee',
		status: 'Invited',
	},
	{
		name: 'Peter Ekpo',
		email: 'peter@exquisappfactory.com',
		department: 'Product',
		role: 'Employee',
		status: 'Suspended',
	},
];
