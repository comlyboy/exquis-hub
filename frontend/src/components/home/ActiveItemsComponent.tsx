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
import { formatDate } from '@/lib/format';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useCoursesStore } from '@/store/courses.store';
import { useExpensesStore } from '@/store/expenses.store';
import { useLeaveStore } from '@/store/leave.store';
import { useTicketsStore } from '@/store/tickets.store';

type ActiveTab = 'To do' | 'Tickets' | 'Requests';

const statusTones: Record<string, StatusTone> = {
	Pending: 'warn',
	Assigned: 'info',
	Approved: 'info',
	Resolved: 'success',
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
	const tickets = useTicketsStore((state) => state.tickets);
	const courses = useCoursesStore((state) => state.courses);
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
			...courses
				.filter(
					(course) =>
						course.type === 'Required' &&
						course.completedLessons.length < course.lessons.length,
				)
				.map((course) => ({
					key: course.id,
					title: `Finish ${course.title}`,
					detail: course.dueDate
						? `Required, due ${formatDate(course.dueDate)}`
						: 'Required',
					to: `/courses/${course.id}`,
				})),
		],
		Tickets: tickets
			.filter((ticket) => isMine(ticket.requester))
			.map((ticket) => ({
				key: String(ticket.id),
				title: ticket.subject,
				detail: `TKT-${ticket.id} · ${ticket.assignee}`,
				aside: statusDot(ticket.status),
			})),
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
