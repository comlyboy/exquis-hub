import { useState } from 'react';

import { TicketCardComponent } from '@/components/help-desk/TicketCardComponent';
import {
	ticketStatuses,
	type ITicket,
	type TicketStatus,
} from '@/data/help-desk';
import { allowedMoves } from '@/lib/tickets';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { parseClassnames } from '@/utils/parseClassnames';

/** Four columns, one per status. A drop is checked against the same rules as the menu. */
export function TicketBoardComponent({ tickets }: { tickets: ITicket[] }) {
	const currentUser = useCurrentUser();
	const moveTicket = useTicketsStore((state) => state.moveTicket);
	const [overColumn, setOverColumn] = useState<TicketStatus | null>(null);

	const drop = (status: TicketStatus, ticketId: string) => {
		setOverColumn(null);
		const ticket = tickets.find((item) => item.id === ticketId);
		if (!ticket || ticket.status === status) return;
		if (!allowedMoves(ticket, currentUser.email).includes(status)) {
			useAlertStore
				.getState()
				.showError(
					status === 'Done'
						? 'Only the person who created a ticket can mark it Done.'
						: `You cannot move this ticket to ${status}.`,
				);
			return;
		}
		moveTicket(ticketId, status, currentUser.email);
		useAlertStore.getState().showSuccess(`Moved to ${status}`);
	};

	return (
		<div
			data-tour="ticket-board"
			className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
		>
			{ticketStatuses.map((status) => {
				const inColumn = tickets.filter((ticket) => ticket.status === status);
				return (
					<section
						key={status}
						aria-label={status}
						onDragOver={(event) => {
							event.preventDefault();
							setOverColumn(status);
						}}
						onDragLeave={() => setOverColumn(null)}
						onDrop={(event) => {
							event.preventDefault();
							drop(status, event.dataTransfer.getData('text/plain'));
						}}
						className={parseClassnames(
							'flex min-h-32 min-w-0 flex-col gap-2 rounded-[20px] border bg-panel p-3',
							{
								'border-accent': overColumn === status,
								'border-rule': overColumn !== status,
							},
						)}
					>
						<h2 className="flex items-center justify-between px-2 text-base font-light">
							{status}
							<span className="text-[13px] text-mute">{inColumn.length}</span>
						</h2>
						<ul className="flex flex-col gap-2">
							{inColumn.map((ticket) => (
								<TicketCardComponent key={ticket.id} ticket={ticket} />
							))}
						</ul>
						{inColumn.length === 0 && (
							<p className="px-2 text-sm text-mute">Nothing here.</p>
						)}
					</section>
				);
			})}
		</div>
	);
}
