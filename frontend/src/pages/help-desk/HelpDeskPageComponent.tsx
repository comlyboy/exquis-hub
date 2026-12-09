import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { HelpDeskHeaderComponent } from '@/components/help-desk/HelpDeskHeaderComponent';
import { TicketBoardComponent } from '@/components/help-desk/TicketBoardComponent';
import { TicketFormComponent } from '@/components/help-desk/TicketFormComponent';
import { TicketListComponent } from '@/components/help-desk/TicketListComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { matchesSearch } from '@/lib/search';
import { canSeeTicket } from '@/lib/tickets';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';

type Scope = 'All mine' | 'Assigned to me' | 'Created by me';
type ViewMode = 'Board' | 'List';

export function HelpDeskPageComponent() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const currentUser = useCurrentUser();
	const canAdd = useCanView([DefinedUserPermissions.ticket.add]);
	const tickets = useTicketsStore((state) => state.tickets);
	const [scope, setScope] = useState<Scope>('All mine');
	const [viewMode, setViewMode] = useState<ViewMode>('Board');
	const [search, setSearch] = useState('');
	const newTicketType = searchParams.get('new');

	// Private by design: a ticket is only ever listed for its two people.
	const mine = tickets.filter((ticket) =>
		canSeeTicket(ticket, currentUser.email),
	);
	const inScope = (ticket: (typeof mine)[number], value: Scope) =>
		value === 'All mine' ||
		(value === 'Assigned to me'
			? ticket.assigneeEmail === currentUser.email
			: ticket.creatorEmail === currentUser.email);
	const shown = mine
		.filter((ticket) => inScope(ticket, scope))
		.filter((ticket) =>
			matchesSearch(search, ticket.title, ticket.id, ticket.type),
		);

	const closeDialog = () => setSearchParams({}, { replace: true });

	return (
		<>
			<HelpDeskHeaderComponent
				title="Help desk"
				actionLabel={canAdd ? 'New ticket' : undefined}
				onAction={() => setSearchParams({ new: 'task' })}
			/>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<FilterTabsComponent
					label="Which tickets"
					value={scope}
					onChange={setScope}
					tabs={(['All mine', 'Assigned to me', 'Created by me'] as const).map(
						(value) => ({
							value,
							count: mine.filter((ticket) => inScope(ticket, value)).length,
						}),
					)}
				/>
				<div className="flex flex-wrap items-center gap-2.5">
					<SearchBarComponent
						label="Search tickets"
						value={search}
						onChange={setSearch}
					/>
					<div role="group" aria-label="View" className="flex gap-2">
						{(['Board', 'List'] as const).map((value) => (
							<button
								key={value}
								type="button"
								aria-pressed={viewMode === value}
								onClick={() => setViewMode(value)}
								className={parseClassnames(
									'cursor-pointer rounded-full border px-5 py-3 font-normal',
									{
										'border-invert bg-invert text-on-invert':
											viewMode === value,
										'border-rule hover:border-ink': viewMode !== value,
									},
								)}
							>
								{value}
							</button>
						))}
					</div>
				</div>
			</div>
			{viewMode === 'Board' ? (
				<TicketBoardComponent tickets={shown} />
			) : (
				<TicketListComponent tickets={shown} />
			)}
			<DialogLayoutComponent
				title={newTicketType === 'access' ? 'Request access' : 'New ticket'}
				isOpen={canAdd && newTicketType !== null}
				onClose={closeDialog}
			>
				<TicketFormComponent
					defaultType={newTicketType === 'access' ? 'Access request' : 'Task'}
					onDone={(ticketId) => {
						closeDialog();
						navigate(`/help-desk/tickets/${ticketId}`);
					}}
				/>
			</DialogLayoutComponent>
		</>
	);
}
