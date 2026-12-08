import { useState } from 'react';

import { EmptyStateComponent } from '@/components/ui/EmptyStateComponent';
import { PeopleIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SegmentedControlComponent } from '@/components/ui/SegmentedControlComponent';

const views = [
	{ value: 'people', label: 'People' },
	{ value: 'departments', label: 'Departments' },
];

export function DirectoryPageComponent() {
	const [view, setView] = useState('people');

	return (
		<>
			<PageHeaderComponent eyebrow="Company" title="Directory" />
			<SegmentedControlComponent
				label="View"
				options={views}
				value={view}
				onChange={setView}
			/>
			<EmptyStateComponent
				icon={PeopleIcon}
				title={view === 'people' ? 'No people yet' : 'No departments yet'}
				description="Records will appear here once the directory is connected to the server."
			/>
		</>
	);
}
