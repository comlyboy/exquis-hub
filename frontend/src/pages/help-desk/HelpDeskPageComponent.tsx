import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { TicketFormComponent } from '@/components/help-desk/TicketFormComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { CheckIcon, MailIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { RecordRowComponent } from '@/components/ui/RecordRowComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { technicians, type TicketStatus } from '@/data/tickets';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';

type TicketTab = 'All' | TicketStatus;

const tabs: TicketTab[] = ['All', 'Pending', 'Assigned', 'Resolved'];
const tones: Record<TicketStatus, StatusTone> = {
	Pending: 'warn',
	Assigned: 'info',
	Resolved: 'success',
};

export function HelpDeskPageComponent() {
	const { tickets: allTickets, assign, resolve } = useTicketsStore();
	const currentUser = useCurrentUser();
	const canViewAll = useCanView([DefinedUserPermissions.ticket.viewAll]);
	const canAdd = useCanView([DefinedUserPermissions.ticket.add]);
	const canAssign = useCanView([DefinedUserPermissions.ticket.assign]);
	const canResolve = useCanView([DefinedUserPermissions.ticket.resolve]);
	const tickets = canViewAll
		? allTickets
		: allTickets.filter((ticket) => ticket.requester === currentUser.name);
	const [tab, setTab] = useState<TicketTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [openId, setOpenId] = useState<number | null>(null);
	const [checkedIds, setCheckedIds] = useState<number[]>([]);
	const [isFormOpen, setIsFormOpen] = useState(false);

	const countOf = (value: TicketTab) =>
		tickets.filter((ticket) => value === 'All' || ticket.status === value)
			.length;
	const visible = tickets.filter(
		(ticket) =>
			(tab === 'All' || ticket.status === tab) &&
			matchesSearch(
				searchTerm,
				ticket.subject,
				ticket.assignee,
				`TKT-${ticket.id}`,
			),
	);
	const openTicket =
		visible.find((ticket) => ticket.id === openId) ?? visible[0];
	// Only rows still on screen are acted on, so a filter never hides what a bulk action changes.
	const actionIds = visible
		.map(({ id }) => id)
		.filter((id) => checkedIds.includes(id));
	const toggle = (id: number) =>
		setCheckedIds((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id],
		);

	return (
		<>
			<PageHeaderComponent
				title="Help desk"
				actionLabel={canAdd ? 'New ticket' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search tickets"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<FilterTabsComponent
					label="Ticket status"
					value={tab}
					onChange={setTab}
					tabs={tabs.map((value) => ({ value, count: countOf(value) }))}
				/>
				{actionIds.length > 0 && (canAssign || canResolve) && (
					<div className="flex flex-wrap items-center gap-3">
						<span className="text-mute">{actionIds.length} selected</span>
						{canAssign && (
							<select
								aria-label="Assign selected tickets to a technician"
								value=""
								onChange={(event) => {
									assign(actionIds, event.target.value);
									setCheckedIds([]);
								}}
								className="cursor-pointer rounded-full border border-rule bg-paper px-5 py-3"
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
						)}
						{canResolve && (
							<ButtonComponent
								onClick={() => {
									resolve(actionIds);
									setCheckedIds([]);
								}}
							>
								Mark resolved
							</ButtonComponent>
						)}
					</div>
				)}
			</div>
			<div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
				<ul className="flex flex-col gap-2.5">
					{visible.map((ticket) => (
						<RecordRowComponent
							key={ticket.id}
							reference={`TKT-${ticket.id}`}
							title={ticket.subject}
							detail={`${ticket.requester} · ${ticket.category}`}
							isSelected={ticket.id === openTicket?.id}
							onSelect={() => setOpenId(ticket.id)}
							status={
								<StatusDotComponent
									label={ticket.status}
									tone={tones[ticket.status]}
								/>
							}
							leading={
								(canAssign || canResolve) && (
									<input
										type="checkbox"
										aria-label={`Select ticket ${ticket.id}`}
										checked={checkedIds.includes(ticket.id)}
										onChange={() => toggle(ticket.id)}
										className={parseClassnames('size-5 accent-dot-info', {
											'scheme-light': ticket.id === openTicket?.id,
										})}
									/>
								)
							}
						/>
					))}
					{visible.length === 0 && (
						<li className="text-mute">No tickets match.</li>
					)}
				</ul>
				{openTicket && (
					<CardLayoutComponent variant="accent">
						<div className="flex justify-between gap-3">
							<div>
								<span>TKT-{openTicket.id}</span>
								<h2 className="text-[32px] leading-[1.15] font-normal">
									{openTicket.subject}
								</h2>
							</div>
							<IconButtonComponent
								variant="onAccent"
								label="Reply"
								icon={MailIcon}
								onClick={() => notifyNotConnected('Messaging')}
							/>
						</div>
						<div className="flex flex-wrap gap-2.5">
							<ChipComponent title={openTicket.requester} detail="Requester" />
							<ChipComponent title={openTicket.assignee} detail="Assigned to" />
							<ChipComponent title={openTicket.category} detail="Category" />
						</div>
						<div className="flex items-end justify-between gap-3">
							<span className="text-xl">{openTicket.status}</span>
							{canResolve && openTicket.status !== 'Resolved' && (
								<IconButtonComponent
									variant="solid"
									size="large"
									label="Resolve this ticket"
									icon={CheckIcon}
									onClick={() => resolve([openTicket.id])}
								/>
							)}
						</div>
					</CardLayoutComponent>
				)}
			</div>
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
