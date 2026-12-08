import { useState } from 'react';

import { LeaveFormComponent } from '@/components/hr/LeaveFormComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { ProgressBarComponent } from '@/components/ui/ProgressBarComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusTagComponent,
	type StatusTone,
} from '@/components/ui/StatusTagComponent';
import { currentUser } from '@/data/current-user';
import { dummyNewStarters, type LeaveStatus } from '@/data/hr';
import { formatDate } from '@/lib/format';
import { matchesSearch } from '@/lib/search';
import { useLeaveStore } from '@/store/leave.store';

const tones: Record<LeaveStatus, StatusTone> = {
	Pending: 'warn',
	Approved: 'success',
	Rejected: 'danger',
};

export function HrPageComponent() {
	const { requests, decide } = useLeaveStore();
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent
				title="HR"
				actionLabel="Request leave"
				onAction={() => setIsFormOpen(true)}
			/>
			<SearchBarComponent
				scope="Employees"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<h2 className="mx-4 mb-3 text-[19px] font-semibold sm:mx-8">
				Leave requests
			</h2>
			<DataTableComponent
				caption="Leave requests"
				rows={requests.filter((request) =>
					matchesSearch(searchTerm, request.employee),
				)}
				rowKey={(request) => request.id}
				emptyMessage="No leave requests match."
				columns={[
					{
						header: 'Employee',
						cell: (request) => (
							<b className="font-semibold">{request.employee}</b>
						),
					},
					{
						header: 'Dates',
						cell: (request) =>
							`${formatDate(request.from)} to ${formatDate(request.to)}`,
					},
					{ header: 'Type', cell: (request) => request.type },
					{
						header: 'Status',
						cell: (request) => (
							<StatusTagComponent
								label={request.status}
								tone={tones[request.status]}
							/>
						),
					},
					{
						header: 'Decision',
						cell: (request) =>
							request.status === 'Pending' &&
							(request.employee === currentUser.fullName ? (
								<span className="text-mute">Waiting for an approver</span>
							) : (
								<span className="flex gap-2">
									<ButtonComponent
										onClick={() => decide(request.id, 'Approved')}
									>
										Approve
									</ButtonComponent>
									<ButtonComponent
										onClick={() => decide(request.id, 'Rejected')}
									>
										Reject
									</ButtonComponent>
								</span>
							)),
					},
				]}
			/>
			<h2 className="mx-4 mb-3 text-[19px] font-semibold sm:mx-8">
				Onboarding
			</h2>
			<DataTableComponent
				caption="Onboarding"
				rows={dummyNewStarters.filter((starter) =>
					matchesSearch(searchTerm, starter.name),
				)}
				rowKey={(starter) => starter.name}
				columns={[
					{
						header: 'New starter',
						cell: (starter) => <b className="font-semibold">{starter.name}</b>,
					},
					{ header: 'Role', cell: (starter) => starter.role },
					{
						header: 'Starts',
						cell: (starter) => formatDate(starter.startDate),
					},
					{
						header: 'Checklist',
						cell: (starter) => (
							<ProgressBarComponent
								done={starter.stepsDone}
								total={starter.stepsTotal}
							/>
						),
					},
				]}
			/>
			<DialogLayoutComponent
				title="Request leave"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<LeaveFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
