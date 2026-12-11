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
	/** Withdraws a request that has not been answered yet. */
	cancel: (id: string) => void;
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
	cancel: (id) =>
		set(({ requests }) => ({
			requests: requests.filter((request) => request.id !== id),
		})),
	decide: (id, status) =>
		set(({ requests }) => ({
			requests: requests.map((request) =>
				request.id === id ? { ...request, status } : request,
			),
		})),
}));
