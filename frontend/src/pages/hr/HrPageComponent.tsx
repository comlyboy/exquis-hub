import { useState } from 'react';

import { LeaveBalancesComponent } from '@/components/hr/LeaveBalancesComponent';
import { LeaveCalendarComponent } from '@/components/hr/LeaveCalendarComponent';
import { LeaveFormComponent } from '@/components/hr/LeaveFormComponent';
import { LeaveRequestsComponent } from '@/components/hr/LeaveRequestsComponent';
import { NeedsAttentionComponent } from '@/components/hr/NeedsAttentionComponent';
import { NewStartersComponent } from '@/components/hr/NewStartersComponent';
import { UpcomingHolidaysComponent } from '@/components/hr/UpcomingHolidaysComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { dummyNewStarters } from '@/data/hr';
import { DefinedUserPermissions } from '@/data/permissions';
import { useLeaveScope, type LeaveScope } from '@/hooks/useLeaveScope';
import { matchesSearch } from '@/lib/search';
import { useCanView } from '@/store/auth.store';

/** What the page is for, from the point of view of whoever is looking. */
const subtitles: Record<LeaveScope, string> = {
	me: 'Your leave, your allowance and the days off coming up.',
	team: 'Your leave, and who in your team is off and what waits on you.',
	everyone: 'Leave across the company, and the people about to join.',
};
const listTitles: Record<LeaveScope, string> = {
	me: 'Your requests',
	team: 'Team requests',
	everyone: 'All requests',
};

/**
 * One page that fits the person looking. Everyone sees their own balance and requests; a manager also sees their
 * team and what waits for them to decide; HR sees the whole company and its new starters.
 */
export function HrPageComponent() {
	const { scope, scopeLabel, requests, users } = useLeaveScope();
	const canAdd = useCanView([DefinedUserPermissions.leave.add]);
	const canViewOnboarding = useCanView([
		DefinedUserPermissions.onboarding.view,
	]);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const departmentOf = (employee: string) =>
		users.find((user) => user.name === employee)?.department;
	const departments =
		scope === 'everyone'
			? [...new Set(users.map((user) => user.department))].sort()
			: undefined;
	const listedRequests =
		scope === 'me'
			? requests
			: requests.filter((request) =>
					matchesSearch(searchTerm, request.employee, request.type),
				);
	const starters = dummyNewStarters.filter((starter) =>
		matchesSearch(searchTerm, starter.name, starter.role),
	);

	return (
		<>
			<PageHeaderComponent
				title="HR"
				subtitle={subtitles[scope]}
				actionLabel={canAdd ? 'Request leave' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				{scope !== 'me' && (
					<SearchBarComponent
						label="Search people"
						value={searchTerm}
						onChange={setSearchTerm}
					/>
				)}
			</PageHeaderComponent>

			<NeedsAttentionComponent />

			<div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<LeaveCalendarComponent
					requests={requests}
					scopeLabel={scopeLabel}
					departmentOf={departmentOf}
					departments={departments}
				/>
				<div className="flex flex-col gap-4">
					<LeaveBalancesComponent />
					<UpcomingHolidaysComponent />
				</div>
			</div>

			<LeaveRequestsComponent
				title={listTitles[scope]}
				requests={listedRequests}
				showEmployee={scope !== 'me'}
			/>

			{canViewOnboarding && <NewStartersComponent starters={starters} />}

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
