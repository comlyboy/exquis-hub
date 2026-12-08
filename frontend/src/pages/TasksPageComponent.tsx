import { useState } from 'react';

import { TaskFormComponent } from '@/components/TaskFormComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { EmptyStateComponent } from '@/components/ui/EmptyStateComponent';
import { TaskIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { PrimaryButtonComponent } from '@/components/ui/PrimaryButtonComponent';
import { SegmentedControlComponent } from '@/components/ui/SegmentedControlComponent';
import { notifyNotConnected } from '@/lib/not-connected';

const filters = [
	{ value: 'mine', label: 'My tasks' },
	{ value: 'all', label: 'All tasks' },
	{ value: 'done', label: 'Done' },
];

export function TasksPageComponent() {
	const [filter, setFilter] = useState('mine');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent eyebrow="Operations" title="Tasks">
				<PrimaryButtonComponent onClick={() => setIsFormOpen(true)}>
					New task
				</PrimaryButtonComponent>
			</PageHeaderComponent>
			<SegmentedControlComponent
				label="Filter tasks"
				options={filters}
				value={filter}
				onChange={setFilter}
			/>
			<EmptyStateComponent
				icon={TaskIcon}
				title="No tasks yet"
				description="Tasks will appear here once they are connected to the server."
			/>
			<DialogLayoutComponent
				title="New task"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<TaskFormComponent
					onSubmit={() => notifyNotConnected('Creating a task')}
				/>
			</DialogLayoutComponent>
		</>
	);
}
