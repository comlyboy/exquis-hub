import { create } from 'zustand';

import {
	dummyLeaveRequests,
	type ILeaveRequest,
	type LeaveStatus,
} from '@/data/hr';

interface ILeaveStore {
	requests: ILeaveRequest[];
	requestLeave: (request: Omit<ILeaveRequest, 'id' | 'status'>) => void;
	decide: (id: string, status: LeaveStatus) => void;
}

export const useLeaveStore = create<ILeaveStore>((set) => ({
	requests: dummyLeaveRequests,
	requestLeave: (request) =>
		set(({ requests }) => ({
			requests: [
				{
					...request,
					id: `LV-${String(30 + requests.length).padStart(3, '0')}`,
					status: 'Pending',
				},
				...requests,
			],
		})),
	decide: (id, status) =>
		set(({ requests }) => ({
			requests: requests.map((request) =>
				request.id === id ? { ...request, status } : request,
			),
		})),
}));
