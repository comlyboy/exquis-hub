import { useState } from 'react';

import { TicketFormComponent } from '@/components/TicketFormComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { EmptyStateComponent } from '@/components/ui/EmptyStateComponent';
import { TicketIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { PrimaryButtonComponent } from '@/components/ui/PrimaryButtonComponent';
import { SegmentedControlComponent } from '@/components/ui/SegmentedControlComponent';
import { notifyNotConnected } from '@/lib/not-connected';

const filters = [
	{ value: 'open', label: 'Open' },
	{ value: 'waiting', label: 'Waiting' },
	{ value: 'resolved', label: 'Resolved' },
];

export function HelpDeskPageComponent() {
	const [filter, setFilter] = useState('open');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent eyebrow="IT support" title="Help desk">
				<PrimaryButtonComponent onClick={() => setIsFormOpen(true)}>
					New ticket
				</PrimaryButtonComponent>
			</PageHeaderComponent>
			<SegmentedControlComponent
				label="Filter tickets"
				options={filters}
				value={filter}
				onChange={setFilter}
			/>
			<EmptyStateComponent
				icon={TicketIcon}
				title="No tickets"
				description="Tickets will appear here once the help desk is connected to the server."
			/>
			<DialogLayoutComponent
				title="New ticket"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<TicketFormComponent
					onSubmit={() => notifyNotConnected('Raising a ticket')}
				/>
			</DialogLayoutComponent>
		</>
	);
}
