import { Link } from 'react-router';

import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { type ITicket } from '@/data/help-desk';
import { formatDate } from '@/lib/format';
import { isOverdue, statusTones } from '@/lib/tickets';
import { useCurrentUser } from '@/store/auth.store';
import { useUsersStore } from '@/store/users.store';

export function TicketListComponent({ tickets }: { tickets: ITicket[] }) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;

	if (!tickets.length) return <p className="text-mute">No tickets to show.</p>;

	return (
		<ul className="flex flex-col gap-2">
			{tickets.map((ticket) => {
				const isCreator = ticket.creatorEmail === currentUser.email;
				return (
					<li key={ticket.id}>
						<Link
							to={`/help-desk/tickets/${ticket.id}`}
							className="flex items-center gap-3 rounded-[32px] border border-rule bg-panel px-5 py-2.5 hover:border-ink"
						>
							<span className="hidden w-16 shrink-0 text-sm text-mute sm:block">
								{ticket.id}
							</span>
							<span className="flex min-w-0 flex-1 flex-col">
								<span className="truncate text-base">{ticket.title}</span>
								<span className="truncate text-[13px] text-mute">
									{isCreator
										? `For ${nameOf(ticket.assigneeEmail)}`
										: `From ${nameOf(ticket.creatorEmail)}`}
									{' · '}
									{ticket.type} · {ticket.priority}
									{ticket.dueDate &&
										` · ${isOverdue(ticket) ? 'Overdue' : 'Due'} ${formatDate(ticket.dueDate)}`}
								</span>
							</span>
							<StatusDotComponent
								label={ticket.status}
								tone={statusTones[ticket.status]}
							/>
						</Link>
					</li>
				);
			})}
		</ul>
	);
}
