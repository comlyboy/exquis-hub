import { useState } from 'react';

import {
	HomeListComponent,
	type IHomeListItem,
} from '@/components/home/HomeListComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { useNotifications } from '@/hooks/useNotifications';
import { formatDate } from '@/lib/format';
import { daysUntil, renewalWarningDays } from '@/lib/subscriptions';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useExpensesStore } from '@/store/expenses.store';
import { useLeaveStore } from '@/store/leave.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';
import { useUpskillStore } from '@/store/upskill.store';

type ActiveTab = 'To do' | 'Requests';

const statusTones: Record<string, StatusTone> = {
	Pending: 'warn',
	Approved: 'info',
	Paid: 'success',
	Rejected: 'danger',
};

const statusDot = (status: string) => (
	<StatusDotComponent label={status} tone={statusTones[status] ?? 'info'} />
);

/** Everything of yours that is still moving, across the modules. */
export function ActiveItemsComponent() {
	const [tab, setTab] = useState<ActiveTab>('To do');
	const currentUser = useCurrentUser();
	const canApproveLeave = useCanView([DefinedUserPermissions.leave.approve]);
	const canApproveExpenses = useCanView([
		DefinedUserPermissions.expense.approve,
	]);
	const leaveRequests = useLeaveStore((state) => state.requests);
	const claims = useExpensesStore((state) => state.claims);
	const subscriptions = useSubscriptionsStore((state) => state.subscriptions);
	const assignments = useUpskillStore((state) => state.assignments);
	const learningNotices = useNotifications();
	const isMine = (name: string) => name === currentUser.name;

	const items: Record<ActiveTab, IHomeListItem[]> = {
		// Approvals from other people, then your own required training.
		'To do': [
			...leaveRequests
				.filter(
					(request) =>
						canApproveLeave &&
						request.status === 'Pending' &&
						!isMine(request.employee),
				)
				.map((request) => ({
					key: request.id,
					title: `${request.type} leave to approve`,
					detail: `${request.employee}, from ${formatDate(request.from)}`,
					to: '/hr',
				})),
			...claims
				.filter(
					(claim) =>
						canApproveExpenses &&
						claim.status === 'Pending' &&
						!isMine(claim.submittedBy),
				)
				.map((claim) => ({
					key: claim.id,
					title: claim.purpose,
					detail: `${claim.submittedBy}, ${claim.amount.toLocaleString()}`,
					to: '/expenses',
				})),
			// Overdue check-ins and plans waiting for you.
			...learningNotices
				.filter(
					(notice) =>
						notice.key.startsWith('check-in-') ||
						notice.key.startsWith('approve-'),
				)
				.map(({ key, title, detail, to }) => ({ key, title, detail, to })),
			// Renewals of subscriptions you own, so none rolls over by surprise.
			...subscriptions
				.filter(
					(subscription) =>
						subscription.ownerEmail === currentUser.email &&
						subscription.status === 'Active' &&
						daysUntil(subscription.renewalDate) <= renewalWarningDays,
				)
				.map((subscription) => ({
					key: subscription.id,
					title: `${subscription.vendor} renews ${formatDate(subscription.renewalDate)}`,
					detail: 'Subscription you own',
					to: `/assets/subscriptions/${subscription.id}`,
				})),
			...assignments
				.filter(
					(item) =>
						item.assigneeEmail === currentUser.email &&
						item.status !== 'Completed',
				)
				.map((item) => ({
					key: item.id,
					title: `Finish ${item.title}`,
					detail: `Assigned course, due ${formatDate(item.deadline)}`,
					to: '/upskill/assignments',
				})),
		],
		Requests: [
			...leaveRequests
				.filter((request) => isMine(request.employee))
				.map((request) => ({
					key: request.id,
					title: `${request.type} leave`,
					detail: `${formatDate(request.from)} to ${formatDate(request.to)}`,
					aside: statusDot(request.status),
				})),
			...claims
				.filter((claim) => isMine(claim.submittedBy))
				.map((claim) => ({
					key: claim.id,
					title: claim.purpose,
					detail: `Expense claim, ${claim.amount.toLocaleString()}`,
					aside: statusDot(claim.status),
				})),
		],
	};

	return (
		<CardLayoutComponent className="gap-4">
			<h2 className="text-2xl font-light">My active items</h2>
			<FilterTabsComponent
				label="Active items"
				value={tab}
				onChange={setTab}
				tabs={(Object.keys(items) as ActiveTab[]).map((value) => ({
					value,
					count: items[value].length,
				}))}
			/>
			<HomeListComponent
				items={items[tab]}
				emptyMessage="Nothing here right now."
			/>
		</CardLayoutComponent>
	);
}
