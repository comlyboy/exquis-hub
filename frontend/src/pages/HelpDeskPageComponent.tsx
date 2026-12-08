import { useState } from 'react';

import { TicketFormComponent } from '@/components/help-desk/TicketFormComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { EditIcon, MailIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusTagComponent,
	type StatusTone,
} from '@/components/ui/StatusTagComponent';
import { technicians, type TicketStatus } from '@/data/tickets';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useTicketsStore } from '@/store/tickets.store';

type TicketTab = 'All tickets' | TicketStatus;

const tabs: TicketTab[] = ['All tickets', 'Pending', 'Assigned', 'Resolved'];
const tones: Record<TicketStatus, StatusTone> = {
	Pending: 'warn',
	Assigned: 'danger',
	Resolved: 'success',
};

export function HelpDeskPageComponent() {
	const { tickets, assign, resolve } = useTicketsStore();
	const [tab, setTab] = useState<TicketTab>('All tickets');
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [isFormOpen, setIsFormOpen] = useState(false);

	const visible = tickets.filter(
		(ticket) =>
			(tab === 'All tickets' || ticket.status === tab) &&
			matchesSearch(
				searchTerm,
				ticket.subject,
				ticket.assignee,
				`TKT-${ticket.id}`,
			),
	);
	// Only rows still on screen are acted on, so a filter never hides what a bulk action changes.
	const actionIds = visible
		.map(({ id }) => id)
		.filter((id) => selectedIds.includes(id));
	const toggle = (id: number) =>
		setSelectedIds((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id],
		);

	return (
		<>
			<PageHeaderComponent
				title="All tickets"
				actionLabel="New ticket"
				onAction={() => setIsFormOpen(true)}
				links={
					<ButtonComponent
						variant="link"
						onClick={() => notifyNotConnected('Import')}
					>
						Import request
					</ButtonComponent>
				}
			/>
			<SearchBarComponent
				scope="Tickets"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<div className="flex min-h-10 flex-wrap items-center gap-x-6 px-4 sm:px-8">
				<select
					aria-label="Assign selected tickets to a technician"
					value=""
					disabled={!actionIds.length}
					onChange={(event) => {
						assign(actionIds, event.target.value);
						setSelectedIds([]);
					}}
					className="cursor-pointer bg-transparent py-2 text-sm font-semibold text-brand-text disabled:cursor-not-allowed disabled:opacity-50"
				>
					<option value="" disabled>
						Assign to
					</option>
					{technicians.map((name) => (
						<option key={name} value={name}>
							{name}
						</option>
					))}
				</select>
				<ButtonComponent
					variant="link"
					disabled={!actionIds.length}
					onClick={() => {
						resolve(actionIds);
						setSelectedIds([]);
					}}
				>
					Mark resolved
				</ButtonComponent>
				{actionIds.length > 0 && (
					<span className="text-mute">{actionIds.length} selected</span>
				)}
			</div>
			<FilterTabsComponent
				label="Ticket status"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({
					value,
					count: tickets.filter(
						(ticket) => value === 'All tickets' || ticket.status === value,
					).length,
				}))}
			/>
			<DataTableComponent
				caption="Tickets"
				rows={visible}
				rowKey={(ticket) => String(ticket.id)}
				emptyMessage="No tickets match."
				columns={[
					{
						header: 'Select',
						cell: (ticket) => (
							<input
								type="checkbox"
								aria-label={`Select ticket ${ticket.id}`}
								checked={selectedIds.includes(ticket.id)}
								onChange={() => toggle(ticket.id)}
								className="size-5 accent-brand"
							/>
						),
					},
					{
						header: 'Ticket',
						cell: (ticket) => <span className="text-mute">{ticket.id}</span>,
					},
					{
						header: 'Subject',
						cell: (ticket) => <b className="font-semibold">{ticket.subject}</b>,
					},
					{ header: 'Assigned to', cell: (ticket) => ticket.assignee },
					{ header: 'Group', cell: (ticket) => ticket.category },
					{
						header: 'Status',
						cell: (ticket) => (
							<StatusTagComponent
								label={ticket.status}
								tone={tones[ticket.status]}
							/>
						),
					},
					{
						header: 'Actions',
						cell: (ticket) => (
							<span className="flex">
								<IconButtonComponent
									label={`Message about ticket ${ticket.id}`}
									icon={MailIcon}
									onClick={() => notifyNotConnected('Messaging')}
								/>
								<IconButtonComponent
									label={`Edit ticket ${ticket.id}`}
									icon={EditIcon}
									onClick={() => notifyNotConnected('Editing a ticket')}
								/>
							</span>
						),
					},
				]}
			/>
			<DialogLayoutComponent
				title="New ticket"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<TicketFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
