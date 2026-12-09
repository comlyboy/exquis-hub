import { type StatusTone } from '@/components/ui/StatusDotComponent';
import { type ITicket, type TicketStatus } from '@/data/help-desk';
import { todayIso } from '@/lib/dates';

/** Only the two people on a ticket may see it. Nobody else, admins included. */
export function canSeeTicket(ticket: ITicket, email: string) {
	return ticket.creatorEmail === email || ticket.assigneeEmail === email;
}

/**
 * Where this person may move the ticket. The assignee works it (To do, In progress) and sends it to review;
 * only the assigner can mark it Done, or send it back.
 */
export function allowedMoves(ticket: ITicket, email: string): TicketStatus[] {
	const { status } = ticket;
	if (email === ticket.assigneeEmail) {
		if (status === 'To do') return ['In progress'];
		if (status === 'In progress') return ['To do', 'In review'];
		if (status === 'In review') return ['In progress'];
	}
	if (email === ticket.creatorEmail) {
		if (status === 'In review') return ['Done', 'In progress'];
		if (status === 'Done') return ['In progress'];
	}
	return [];
}

export function isOverdue(ticket: ITicket) {
	return (
		ticket.status !== 'Done' && !!ticket.dueDate && ticket.dueDate < todayIso()
	);
}

export const statusTones: Record<TicketStatus, StatusTone> = {
	'To do': 'info',
	'In progress': 'warn',
	'In review': 'info',
	Done: 'success',
};

export const priorityTones: Record<string, StatusTone> = {
	Low: 'info',
	Medium: 'info',
	High: 'warn',
	Urgent: 'danger',
};

/** "Just now", "3h ago", "2d ago". */
export function timeAgo(isoTimestamp: string) {
	const minutes = Math.round((Date.now() - Date.parse(isoTimestamp)) / 60_000);
	if (minutes < 1) return 'Just now';
	if (minutes < 60) return `${minutes}m ago`;
	if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h ago`;
	return `${Math.round(minutes / 1440)}d ago`;
}
