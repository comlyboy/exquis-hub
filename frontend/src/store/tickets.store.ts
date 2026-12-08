import { create } from 'zustand';

import { dummyTickets, type ITicket } from '@/data/tickets';

interface ITicketsStore {
	tickets: ITicket[];
	createTicket: (
		ticket: Pick<ITicket, 'subject' | 'requester' | 'category'>,
	) => void;
	assign: (ids: number[], assignee: string) => void;
	resolve: (ids: number[]) => void;
}

export const useTicketsStore = create<ITicketsStore>((set) => ({
	tickets: dummyTickets,
	createTicket: (ticket) =>
		set(({ tickets }) => ({
			tickets: [
				{
					...ticket,
					id: Math.max(...tickets.map(({ id }) => id)) + 1,
					assignee: 'Unassigned',
					status: 'Pending',
				},
				...tickets,
			],
		})),
	assign: (ids, assignee) =>
		set(({ tickets }) => ({
			tickets: tickets.map((ticket) =>
				ids.includes(ticket.id)
					? { ...ticket, assignee, status: 'Assigned' }
					: ticket,
			),
		})),
	resolve: (ids) =>
		set(({ tickets }) => ({
			tickets: tickets.map((ticket) =>
				ids.includes(ticket.id) ? { ...ticket, status: 'Resolved' } : ticket,
			),
		})),
}));
