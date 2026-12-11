import { useState } from 'react';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { type ILeaveRequest, type LeaveStatus } from '@/data/hr';
import { formatDate } from '@/lib/format';
import { dayCount } from '@/lib/leave';
import { useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';

type StatusTab = 'All' | LeaveStatus;

const tabs: StatusTab[] = ['All', 'Pending', 'Approved', 'Rejected'];
const tones: Record<LeaveStatus, StatusTone> = {
	Pending: 'warn',
	Approved: 'success',
	Rejected: 'danger',
};

/** The leave in view as a list, newest first. A person can withdraw their own request while it waits. */
export function LeaveRequestsComponent({
	title,
	requests,
	showEmployee,
}: {
	title: string;
	requests: ILeaveRequest[];
	/** Off for a person's own list, where every row is theirs. */
	showEmployee: boolean;
}) {
	const currentUser = useCurrentUser();
	const cancel = useLeaveStore((state) => state.cancel);
	const [tab, setTab] = useState<StatusTab>('All');
	const sorted = [...requests].sort((a, b) => b.from.localeCompare(a.from));
	const visible = sorted.filter(
		(request) => tab === 'All' || request.status === tab,
	);

	return (
		<CardLayoutComponent className="gap-3 rounded-[28px] p-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-xl font-light">{title}</h2>
				<FilterTabsComponent
					size="compact"
					label="Leave status"
					value={tab}
					onChange={setTab}
					tabs={tabs.map((value) => ({
						value,
						count: requests.filter(
							(request) => value === 'All' || request.status === value,
						).length,
					}))}
				/>
			</div>
			{visible.length === 0 ? (
				<p className="text-sm text-mute">No leave requests here.</p>
			) : (
				<ul className="flex flex-col gap-2">
					{visible.map((request) => {
						const days = dayCount(request.from, request.to);
						const isMine = request.employee === currentUser.name;
						return (
							<li
								key={request.id}
								className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-rule px-5 py-2.5"
							>
								<span className="min-w-0">
									<b className="font-medium">
										{showEmployee ? request.employee : request.type}
									</b>
									<span className="block text-[13px] text-mute">
										{showEmployee && `${request.type}, `}
										{formatDate(request.from)}
										{request.to !== request.from &&
											` to ${formatDate(request.to)}`}
										{` · ${days} ${days === 1 ? 'day' : 'days'}`}
									</span>
								</span>
								<span className="flex items-center gap-3">
									{isMine && request.status === 'Pending' && (
										<ButtonComponent
											size="compact"
											onClick={() => cancel(request.id)}
										>
											Withdraw
										</ButtonComponent>
									)}
									<StatusDotComponent
										label={request.status}
										tone={tones[request.status]}
									/>
								</span>
							</li>
						);
					})}
				</ul>
			)}
		</CardLayoutComponent>
	);
}
