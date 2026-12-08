import { useState } from 'react';
import { Link } from 'react-router';

import { CourseTableComponent } from '@/components/courses/CourseTableComponent';
import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import {
	StatusTagComponent,
	type StatusTone,
} from '@/components/ui/StatusTagComponent';
import { currentUser } from '@/data/current-user';
import { useCoursesStore } from '@/store/courses.store';
import { useExpensesStore } from '@/store/expenses.store';
import { useLeaveStore } from '@/store/leave.store';
import { useTicketsStore } from '@/store/tickets.store';

type HomeTab = 'Needs you' | 'My tickets' | 'My claims';

interface IHomeRow {
	reference: string;
	subject: string;
	from: string;
	status: string;
	tone: StatusTone;
	to: string;
}

export function HomePageComponent() {
	const [tab, setTab] = useState<HomeTab>('Needs you');
	const leaveRequests = useLeaveStore((state) => state.requests);
	const claims = useExpensesStore((state) => state.claims);
	const tickets = useTicketsStore((state) => state.tickets);
	const courses = useCoursesStore((state) => state.courses);

	const rows: Record<HomeTab, IHomeRow[]> = {
		'Needs you': [
			...leaveRequests
				.filter(
					(request) =>
						request.status === 'Pending' &&
						request.employee !== currentUser.fullName,
				)
				.map((request) => ({
					reference: request.id,
					subject: `${request.type} leave to approve`,
					from: request.employee,
					status: 'Pending',
					tone: 'warn' as const,
					to: '/hr',
				})),
			...claims
				.filter(
					(claim) =>
						claim.status === 'Pending' &&
						claim.submittedBy !== currentUser.fullName,
				)
				.map((claim) => ({
					reference: claim.id,
					subject: claim.purpose,
					from: claim.submittedBy,
					status: 'Pending',
					tone: 'warn' as const,
					to: '/expenses',
				})),
		],
		'My tickets': tickets
			.filter((ticket) => ticket.requester === currentUser.fullName)
			.map((ticket) => ({
				reference: `TKT-${ticket.id}`,
				subject: ticket.subject,
				from: ticket.assignee,
				status: ticket.status,
				tone:
					ticket.status === 'Resolved'
						? ('success' as const)
						: ('info' as const),
				to: '/help-desk',
			})),
		'My claims': claims
			.filter((claim) => claim.submittedBy === currentUser.fullName)
			.map((claim) => ({
				reference: claim.id,
				subject: claim.purpose,
				from: claim.submittedBy,
				status: claim.status,
				tone:
					claim.status === 'Pending' ? ('warn' as const) : ('success' as const),
				to: '/expenses',
			})),
	};

	const inProgress = courses.filter(
		(course) => course.completedLessons.length < course.lessons.length,
	);

	return (
		<>
			<PageHeaderComponent
				title={`Good morning, ${currentUser.firstName}`}
				links={
					<>
						<Link
							to="/hr"
							className="font-semibold text-brand-text hover:underline"
						>
							Request leave
						</Link>
						<Link
							to="/help-desk"
							className="font-semibold text-brand-text hover:underline"
						>
							Ask IT for help
						</Link>
					</>
				}
			/>
			<div className="h-4" />
			<FilterTabsComponent
				label="Your items"
				value={tab}
				onChange={setTab}
				tabs={(Object.keys(rows) as HomeTab[]).map((value) => ({
					value,
					count: rows[value].length,
				}))}
			/>
			<DataTableComponent
				caption={tab}
				rows={rows[tab]}
				rowKey={(row) => row.reference}
				emptyMessage="You are all caught up."
				columns={[
					{
						header: 'Ref',
						cell: (row) => <span className="text-mute">{row.reference}</span>,
					},
					{
						header: 'Subject',
						cell: (row) => (
							<Link to={row.to} className="font-semibold text-brand-text">
								{row.subject}
							</Link>
						),
					},
					{ header: 'From', cell: (row) => row.from },
					{
						header: 'Status',
						cell: (row) => (
							<StatusTagComponent label={row.status} tone={row.tone} />
						),
					},
				]}
			/>
			<h2 className="mx-4 mb-3 text-[19px] font-semibold sm:mx-8">
				Continue learning
			</h2>
			<CourseTableComponent courses={inProgress.slice(0, 3)} />
		</>
	);
}
