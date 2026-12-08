export type TicketStatus = 'Pending' | 'Assigned' | 'Resolved';

export interface ITicket {
	id: number;
	subject: string;
	requester: string;
	assignee: string;
	category: string;
	status: TicketStatus;
}

export const ticketCategories = ['Network', 'Hardware', 'Software', 'Access'];
export const technicians = ['Mary Eze', 'Tunde Bello'];

export const dummyTickets: ITicket[] = [
	{
		id: 214,
		subject: 'VPN drops every few minutes',
		requester: 'Chidi Nwosu',
		assignee: 'Mary Eze',
		category: 'Network',
		status: 'Assigned',
	},
	{
		id: 213,
		subject: 'Second monitor not detected',
		requester: 'Femi Ade',
		assignee: 'Tunde Bello',
		category: 'Hardware',
		status: 'Pending',
	},
	{
		id: 211,
		subject: 'New starter needs an email account',
		requester: 'Ngozi Ali',
		assignee: 'Mary Eze',
		category: 'Access',
		status: 'Pending',
	},
	{
		id: 209,
		subject: 'Access to the design file server',
		requester: 'Ada Okafor',
		assignee: 'Mary Eze',
		category: 'Access',
		status: 'Assigned',
	},
	{
		id: 206,
		subject: 'Laptop battery drains fast',
		requester: 'Bola Ojo',
		assignee: 'Tunde Bello',
		category: 'Hardware',
		status: 'Resolved',
	},
	{
		id: 204,
		subject: 'Printer on floor 2 jams',
		requester: 'Grace Ibe',
		assignee: 'Tunde Bello',
		category: 'Hardware',
		status: 'Resolved',
	},
	{
		id: 202,
		subject: 'Email not syncing on phone',
		requester: 'Ada Okafor',
		assignee: 'Mary Eze',
		category: 'Software',
		status: 'Resolved',
	},
];
