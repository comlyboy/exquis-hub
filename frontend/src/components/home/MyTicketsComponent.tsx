import { useState } from 'react';

import {
	HomeListComponent,
	type IHomeListItem,
} from '@/components/home/HomeListComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { type ITicket } from '@/data/help-desk';
import { formatDate } from '@/lib/format';
import { statusTones } from '@/lib/tickets';
import { useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';

type TicketTab = 'Assigned to me' | 'Created by me' | 'Waiting for my review';

/** The tickets that need you: what you must do, what you asked for, and what is ready for you to close. */
export function MyTicketsComponent() {
	const currentUser = useCurrentUser();
	const tickets = useTicketsStore((state) => state.tickets);
	const users = useUsersStore((state) => state.users);
	const [tab, setTab] = useState<TicketTab>('Assigned to me');
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;

	const lists: Record<TicketTab, ITicket[]> = {
		'Assigned to me': tickets.filter(
			(ticket) =>
				ticket.assigneeEmail === currentUser.email && ticket.status !== 'Done',
		),
		'Created by me': tickets.filter(
			(ticket) => ticket.creatorEmail === currentUser.email,
		),
		'Waiting for my review': tickets.filter(
			(ticket) =>
				ticket.creatorEmail === currentUser.email &&
				ticket.status === 'In review',
		),
	};
	const toItem = (ticket: ITicket): IHomeListItem => ({
		key: ticket.id,
		title: ticket.title,
		detail: `${ticket.id} · ${
			ticket.creatorEmail === currentUser.email
				? `For ${nameOf(ticket.assigneeEmail)}`
				: `From ${nameOf(ticket.creatorEmail)}`
		}${ticket.dueDate ? ` · Due ${formatDate(ticket.dueDate)}` : ''}`,
		to: `/help-desk/tickets/${ticket.id}`,
		aside: (
			<StatusDotComponent
				label={ticket.status}
				tone={statusTones[ticket.status]}
			/>
		),
	});

	return (
		<CardLayoutComponent className="gap-4">
			<h2 className="text-2xl font-light">My tickets</h2>
			<FilterTabsComponent
				label="My tickets"
				value={tab}
				onChange={setTab}
				tabs={(Object.keys(lists) as TicketTab[]).map((value) => ({
					value,
					count: lists[value].length,
				}))}
			/>
			<HomeListComponent
				items={lists[tab].map(toItem)}
				emptyMessage="No tickets here."
			/>
		</CardLayoutComponent>
	);
}
