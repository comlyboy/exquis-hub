import { create } from 'zustand';

import {
	dummyTickets,
	type ITicket,
	type ITicketEvent,
	type TicketStatus,
} from '@/data/help-desk';
import { allowedMoves } from '@/lib/tickets';
import { useNoticesStore } from '@/store/notices.store';
import { useUsersStore } from '@/store/users.store';

export interface INewTicket {
	title: string;
	details: string;
	type: ITicket['type'];
	priority: ITicket['priority'];
	dueDate: string;
	assigneeEmail: string;
}

interface ITicketsStore {
	tickets: ITicket[];
	createTicket: (ticket: INewTicket, creatorEmail: string) => string;
	/** Refuses a move the person may not make, and says whether it happened. */
	moveTicket: (id: string, status: TicketStatus, byEmail: string) => boolean;
	addComment: (id: string, byEmail: string, text: string) => void;
	/** Writes what was done in a tool onto an Access request ticket. */
	recordAccess: (id: string, byEmail: string, text: string) => void;
}

const nameOf = (email: string) =>
	useUsersStore.getState().users.find((user) => user.email === email)?.name ??
	email;

const newEvent = (
	byEmail: string,
	kind: ITicketEvent['kind'],
	text: string,
): ITicketEvent => ({
	id: crypto.randomUUID(),
	at: new Date().toISOString(),
	byEmail,
	kind,
	text,
});

const otherPerson = (ticket: ITicket, email: string) =>
	email === ticket.creatorEmail ? ticket.assigneeEmail : ticket.creatorEmail;

export const useTicketsStore = create<ITicketsStore>((set, get) => ({
	tickets: dummyTickets,
	createTicket: (ticket, creatorEmail) => {
		const { tickets } = get();
		const id = `TKT-${Math.max(0, ...tickets.map((item) => Number(item.id.slice(4)))) + 1}`;
		const created: ITicket = {
			id,
			title: ticket.title,
			details: ticket.details,
			type: ticket.type,
			priority: ticket.priority,
			dueDate: ticket.dueDate || undefined,
			creatorEmail,
			assigneeEmail: ticket.assigneeEmail,
			status: 'To do',
			events: [
				newEvent(
					creatorEmail,
					'created',
					`Created the ticket and assigned it to ${nameOf(ticket.assigneeEmail)}`,
				),
			],
		};
		set({ tickets: [created, ...tickets] });
		useNoticesStore.getState().push(ticket.assigneeEmail, {
			kind: 'ticket',
			title: 'New ticket for you',
			detail: `${ticket.title}, from ${nameOf(creatorEmail)}`,
			to: `/help-desk/tickets/${id}`,
		});
		return id;
	},
	moveTicket: (id, status, byEmail) => {
		const ticket = get().tickets.find((item) => item.id === id);
		if (!ticket || !allowedMoves(ticket, byEmail).includes(status))
			return false;
		set(({ tickets }) => ({
			tickets: tickets.map((item) =>
				item.id === id
					? {
							...item,
							status,
							events: [
								...item.events,
								newEvent(
									byEmail,
									'status',
									`Moved the ticket from ${item.status} to ${status}`,
								),
							],
						}
					: item,
			),
		}));
		useNoticesStore.getState().push(otherPerson(ticket, byEmail), {
			kind: 'ticket',
			title: `Ticket moved to ${status}`,
			detail: `${ticket.title}, by ${nameOf(byEmail)}`,
			to: `/help-desk/tickets/${id}`,
		});
		return true;
	},
	addComment: (id, byEmail, text) => {
		const ticket = get().tickets.find((item) => item.id === id);
		if (!ticket) return;
		set(({ tickets }) => ({
			tickets: tickets.map((item) =>
				item.id === id
					? {
							...item,
							events: [...item.events, newEvent(byEmail, 'comment', text)],
						}
					: item,
			),
		}));
		useNoticesStore.getState().push(otherPerson(ticket, byEmail), {
			kind: 'ticket',
			title: 'New comment',
			detail: `${ticket.title}, from ${nameOf(byEmail)}`,
			to: `/help-desk/tickets/${id}`,
		});
	},
	recordAccess: (id, byEmail, text) =>
		set(({ tickets }) => ({
			tickets: tickets.map((item) =>
				item.id === id
					? {
							...item,
							events: [...item.events, newEvent(byEmail, 'access', text)],
						}
					: item,
			),
		})),
}));
