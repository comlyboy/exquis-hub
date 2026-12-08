export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ILeaveRequest {
	id: string;
	employee: string;
	from: string;
	to: string;
	type: string;
	status: LeaveStatus;
}

export interface INewStarter {
	name: string;
	role: string;
	startDate: string;
	stepsDone: number;
	stepsTotal: number;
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
];

export const dummyNewStarters: INewStarter[] = [
	{
		name: 'Ngozi Ali',
		role: 'Designer',
		startDate: '2026-12-01',
		stepsDone: 4,
		stepsTotal: 5,
	},
	{
		name: 'Ifeanyi Obi',
		role: 'Backend engineer',
		startDate: '2027-01-05',
		stepsDone: 1,
		stepsTotal: 5,
	},
];
