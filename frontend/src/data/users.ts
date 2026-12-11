export type UserStatus = 'Active' | 'Invited' | 'Deactivated';

export interface IUser {
	email: string;
	name: string;
	department: string;
	jobTitle: string;
	bio?: string;
	/** The reporting manager: approves their learning plans and sees their progress. */
	managerEmail?: string;
	/** A person may hold several roles; their permissions add up. */
	roleIds: string[];
	status: UserStatus;
}

export const departments = [
	'Management',
	'Design',
	'Engineering',
	'Operations',
	'Product',
	'Finance',
];

const email = (name: string) => `${name}@exquisappfactory.com`;

export const dummyUsers: IUser[] = [
	{
		name: 'Cornelius Okeke',
		email: email('cornelius.okeke'),
		department: 'Management',
		jobTitle: 'Administrator',
		roleIds: ['super-admin'],
		status: 'Active',
	},
	{
		name: 'Ada Okafor',
		email: email('ada'),
		department: 'Design',
		jobTitle: 'Design lead',
		managerEmail: email('david'),
		roleIds: ['company-admin', 'manager'],
		status: 'Active',
	},
	{
		name: 'Grace Ibe',
		email: email('grace'),
		department: 'Operations',
		jobTitle: 'People partner',
		managerEmail: email('david'),
		roleIds: ['hr'],
		status: 'Active',
	},
	{
		name: 'Mary Eze',
		email: email('mary'),
		department: 'Operations',
		jobTitle: 'IT support',
		managerEmail: email('grace'),
		roleIds: ['it-support', 'grantor'],
		status: 'Active',
	},
	{
		name: 'David Kalu',
		email: email('david'),
		department: 'Finance',
		jobTitle: 'Chief executive',
		roleIds: ['accountant'],
		status: 'Active',
	},
	{
		name: 'Femi Ade',
		email: email('femi'),
		department: 'Design',
		jobTitle: 'Product designer',
		managerEmail: email('ada'),
		roleIds: ['employee'],
		status: 'Active',
	},
	{
		name: 'Ngozi Ali',
		email: email('ngozi'),
		department: 'Design',
		jobTitle: 'Designer',
		managerEmail: email('ada'),
		roleIds: ['employee'],
		status: 'Invited',
	},
	{
		name: 'Babatunde Abolaji',
		email: email('babatunde'),
		department: 'Engineering',
		jobTitle: 'Senior full stack engineer',
		roleIds: ['employee'],
		status: 'Active',
	},
	{
		name: 'Damola Omotayo',
		email: email('damola'),
		department: 'Engineering',
		jobTitle: 'Senior full stack engineer',
		roleIds: ['employee'],
		status: 'Active',
	},
	{
		name: 'Adeleke Omotayo',
		email: email('adeleke'),
		department: 'Engineering',
		jobTitle: 'Senior full stack engineer',
		roleIds: ['employee'],
		status: 'Active',
	},
	{
		name: 'Peter Ekpo',
		email: email('peter'),
		department: 'Product',
		jobTitle: 'Analyst',
		roleIds: ['employee'],
		status: 'Deactivated',
	},
];
