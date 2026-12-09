import { Link } from 'react-router';

import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import {
	ticketStatuses,
	type ITicket,
	type TicketStatus,
} from '@/data/help-desk';
import { formatDate } from '@/lib/format';
import { allowedMoves, isOverdue, priorityTones } from '@/lib/tickets';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';

/** One ticket on the board. Drag it to another column, or use the menu, which is the way on a phone. */
export function TicketCardComponent({ ticket }: { ticket: ITicket }) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const moveTicket = useTicketsStore((state) => state.moveTicket);
	const moves = allowedMoves(ticket, currentUser.email);
	const isMineToAssign = ticket.creatorEmail === currentUser.email;
	const otherEmail = isMineToAssign
		? ticket.assigneeEmail
		: ticket.creatorEmail;
	const otherName =
		users.find((user) => user.email === otherEmail)?.name ?? otherEmail;

	return (
		<li
			draggable={moves.length > 0}
			onDragStart={(event) => {
				event.dataTransfer.setData('text/plain', ticket.id);
				event.dataTransfer.effectAllowed = 'move';
			}}
			className="flex flex-col gap-3 rounded-[24px] border border-rule bg-paper p-4"
		>
			<Link
				to={`/help-desk/tickets/${ticket.id}`}
				className="flex flex-col gap-1 hover:text-link"
			>
				<span className="text-[13px] text-mute">
					{ticket.id} · {ticket.type}
				</span>
				<span className="text-[17px] leading-snug">{ticket.title}</span>
			</Link>
			<div className="flex flex-wrap items-center gap-x-4 gap-y-1">
				<StatusDotComponent
					label={ticket.priority}
					tone={priorityTones[ticket.priority] ?? 'info'}
				/>
				{ticket.dueDate && (
					<span
						className={
							isOverdue(ticket) ? 'text-sm text-danger' : 'text-sm text-mute'
						}
					>
						{isOverdue(ticket) ? 'Overdue ' : 'Due '}
						{formatDate(ticket.dueDate)}
					</span>
				)}
			</div>
			<p className="text-[13px] text-mute">
				{isMineToAssign ? 'For' : 'From'} {otherName}
			</p>
			{moves.length > 0 && (
				<select
					aria-label={`Move ${ticket.title}`}
					value=""
					onChange={(event) => {
						const target = event.target.value as TicketStatus;
						if (!ticketStatuses.includes(target)) return;
						if (moveTicket(ticket.id, target, currentUser.email))
							useAlertStore.getState().showSuccess(`Moved to ${target}`);
					}}
					className="w-full rounded-full border border-rule bg-paper px-4 py-2 text-sm"
				>
					<option value="" disabled>
						Move to
					</option>
					{moves.map((status) => (
						<option key={status} value={status}>
							{status}
						</option>
					))}
				</select>
			)}
		</li>
	);
}
