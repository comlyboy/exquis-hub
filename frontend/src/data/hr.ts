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

export const dummyLeaveRequests: ILeaveRequest[] = [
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
