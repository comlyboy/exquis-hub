import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { LeaveCalendarComponent } from '@/components/hr/LeaveCalendarComponent';
import { LeaveFormComponent } from '@/components/hr/LeaveFormComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { CheckIcon, CloseIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { StatComponent } from '@/components/ui/StatComponent';
import { dummyNewStarters } from '@/data/hr';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import { matchesSearch } from '@/lib/search';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';

/** Calendar days from the first to the last, counting both. */
function dayCount(from: string, to: string) {
	return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
}

export function HrPageComponent() {
	const { requests: allRequests, decide } = useLeaveStore();
	const currentUser = useCurrentUser();
	const canViewAll = useCanView([DefinedUserPermissions.leave.viewAll]);
	const canAdd = useCanView([DefinedUserPermissions.leave.add]);
	const canApprove = useCanView([DefinedUserPermissions.leave.approve]);
	const canViewOnboarding = useCanView([
		DefinedUserPermissions.onboarding.view,
	]);
	const requests = canViewAll
		? allRequests
		: allRequests.filter((request) => request.employee === currentUser.name);
	const [searchTerm, setSearchTerm] = useState('');
	const [openId, setOpenId] = useState<string | null>(null);
	const [isFormOpen, setIsFormOpen] = useState(false);

	const visible = requests.filter((request) =>
		matchesSearch(searchTerm, request.employee),
	);
	const open = visible.find((request) => request.id === openId) ?? visible[0];

	return (
		<>
			<PageHeaderComponent
				title="HR"
				actionLabel={canAdd ? 'Request leave' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search employees"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			<section className="grid rounded-[40px] border-2 border-accent bg-accent lg:grid-cols-2">
				<div className="rounded-[38px] bg-paper p-7">
					{open ? (
						<LeaveCalendarComponent from={open.from} to={open.to} />
					) : (
						<p className="text-mute">No leave to show.</p>
					)}
				</div>
				<div className="flex flex-col justify-between gap-5 p-7 text-on-accent">
					<h2 className="text-[28px] font-normal">Leave requests</h2>
					<ul className="flex flex-col gap-2.5">
						{visible.map((request) => (
							<li key={request.id}>
								<button
									type="button"
									aria-current={request.id === open?.id}
									onClick={() => setOpenId(request.id)}
									className={parseClassnames(
										'flex w-full cursor-pointer items-center justify-between gap-3 rounded-[34px] border border-on-accent px-6 py-3.5 text-left',
										{ 'bg-deep text-chip': request.id === open?.id },
									)}
								>
									<span>
										<b className="font-medium">{request.employee}</b>
										<br />
										<span className="text-[13px]">
											{request.type}, {formatDate(request.from)} to{' '}
											{formatDate(request.to)}
										</span>
									</span>
									<span className="text-sm">{request.status}</span>
								</button>
							</li>
						))}
						{visible.length === 0 && <li>No leave requests match.</li>}
					</ul>
					{open && (
						<div className="flex flex-wrap items-end justify-between gap-3">
							<StatComponent
								label="Days asked"
								value={dayCount(open.from, open.to)}
							/>
							{open.status === 'Pending' &&
								(canApprove || open.employee === currentUser.name) &&
								(open.employee === currentUser.name ? (
									<span>Waiting for an approver</span>
								) : (
									<span className="flex gap-2.5">
										<IconButtonComponent
											variant="onAccent"
											size="large"
											label="Reject leave"
											icon={CloseIcon}
											onClick={() => decide(open.id, 'Rejected')}
										/>
										<IconButtonComponent
											variant="solid"
											size="large"
											label="Approve leave"
											icon={CheckIcon}
											onClick={() => decide(open.id, 'Approved')}
										/>
									</span>
								))}
						</div>
					)}
				</div>
			</section>
			<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
				{canViewOnboarding &&
					dummyNewStarters
						.filter((starter) => matchesSearch(searchTerm, starter.name))
						.map((starter) => (
							<CardLayoutComponent key={starter.name}>
								<div>
									<h2 className="text-[26px] font-light">
										{starter.name}, onboarding
									</h2>
									<p className="text-mute">
										{starter.role} · starts {formatDate(starter.startDate)}
									</p>
								</div>
								<div className="flex flex-wrap gap-2.5">
									{starter.steps.map((step) => (
										<ChipComponent
											key={step.label}
											title={step.isDone ? `✓ ${step.label}` : step.label}
											detail={step.owner}
										/>
									))}
								</div>
							</CardLayoutComponent>
						))}
			</div>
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
