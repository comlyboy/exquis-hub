export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ILeaveRequest {
	id: string;
	employee: string;
	from: string;
	to: string;
	type: string;
	status: LeaveStatus;
}

export interface IOnboardingStep {
	label: string;
	owner: string;
	isDone: boolean;
}

export interface INewStarter {
	name: string;
	role: string;
	startDate: string;
	steps: IOnboardingStep[];
}

export const leaveTypes = ['Annual', 'Sick', 'Study'];

/** Days a person may take in a year, by leave type. HR will set these once the server holds them. */
export const leaveAllowances: Record<string, number> = {
	Annual: 20,
	Sick: 10,
	Study: 5,
};

export interface IHoliday {
	date: string;
	name: string;
	/** The company has people in both countries, so each holiday says whose it is. */
	region: 'United States' | 'Nigeria' | 'Both';
}

export const dummyHolidays: IHoliday[] = [
	{ date: '2026-11-26', name: 'Thanksgiving', region: 'United States' },
	{ date: '2026-12-25', name: 'Christmas Day', region: 'Both' },
	{ date: '2026-12-26', name: 'Boxing Day', region: 'Nigeria' },
	{ date: '2027-01-01', name: "New Year's Day", region: 'Both' },
	{
		date: '2027-01-18',
		name: 'Martin Luther King Jr. Day',
		region: 'United States',
	},
	{ date: '2027-03-26', name: 'Good Friday', region: 'Both' },
];

export const dummyLeaveRequests: ILeaveRequest[] = [
	{
		id: 'LV-028',
		employee: 'Femi Ade',
		from: '2026-11-02',
		to: '2026-11-03',
		type: 'Annual',
		status: 'Rejected',
	},
	{
		id: 'LV-027',
		employee: 'Femi Ade',
		from: '2026-08-10',
		to: '2026-08-14',
		type: 'Annual',
		status: 'Approved',
	},
	{
		id: 'LV-026',
		employee: 'Femi Ade',
		from: '2026-05-06',
		to: '2026-05-06',
		type: 'Sick',
		status: 'Approved',
	},
	{
		id: 'LV-025',
		employee: 'Ada Okafor',
		from: '2026-03-16',
		to: '2026-03-20',
		type: 'Annual',
		status: 'Approved',
	},
	{
		id: 'LV-024',
		employee: 'Ngozi Ali',
		from: '2026-12-23',
		to: '2026-12-24',
		type: 'Study',
		status: 'Approved',
	},
	{
		id: 'LV-032',
		employee: 'Femi Ade',
		from: '2026-12-22',
		to: '2026-12-24',
		type: 'Annual',
		status: 'Pending',
	},
	{
		id: 'LV-031',
		employee: 'Kemi Obi',
		from: '2026-12-21',
		to: '2026-12-22',
		type: 'Annual',
		status: 'Pending',
	},
	{
		id: 'LV-030',
		employee: 'Bola Ojo',
		from: '2026-12-09',
		to: '2026-12-09',
		type: 'Sick',
		status: 'Pending',
	},
	{
		id: 'LV-029',
		employee: 'Ada Okafor',
		from: '2026-12-29',
		to: '2026-12-31',
		type: 'Annual',
		status: 'Approved',
	},
];

const onboardingSteps = (doneCount: number): IOnboardingStep[] =>
	[
		{ label: 'Contract signed', owner: 'People Operations' },
		{ label: 'Laptop issued', owner: 'IT' },
		{ label: 'Email account', owner: 'IT' },
		{ label: 'Mentor assigned', owner: 'Team lead' },
		{ label: 'Security course', owner: 'New starter' },
	].map((step, index) => ({ ...step, isDone: index < doneCount }));

export const dummyNewStarters: INewStarter[] = [
	{
		name: 'Ngozi Ali',
		role: 'Designer',
		startDate: '2026-12-01',
		steps: onboardingSteps(4),
	},
	{
		name: 'Ifeanyi Obi',
		role: 'Backend engineer',
		startDate: '2027-01-05',
		steps: onboardingSteps(1),
	},
];
