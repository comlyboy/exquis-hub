import { useNavigate } from 'react-router';

import {
	HomeListComponent,
	type IHomeListItem,
} from '@/components/home/HomeListComponent';
import { HomeSectionLayoutComponent } from '@/components/home/HomeSectionLayoutComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { currentUser } from '@/data/current-user';
import {
	dummyAgenda,
	dummyAnnouncements,
	dummyEvents,
	dummyOutToday,
} from '@/data/home';
import { formatDate } from '@/lib/format';
import { useAssetsStore } from '@/store/assets.store';
import { useCoursesStore } from '@/store/courses.store';
import { useExpensesStore } from '@/store/expenses.store';
import { useLeaveStore } from '@/store/leave.store';
import { useTicketsStore } from '@/store/tickets.store';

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

export function HomePageComponent() {
	const navigate = useNavigate();
	const leaveRequests = useLeaveStore((state) => state.requests);
	const claims = useExpensesStore((state) => state.claims);
	const tickets = useTicketsStore((state) => state.tickets);
	const courses = useCoursesStore((state) => state.courses);
	const assets = useAssetsStore((state) => state.assets);

	const isMine = (name: string | null) => name === currentUser.fullName;
	const unfinishedCourses = courses.filter(
		(course) => course.completedLessons.length < course.lessons.length,
	);

	// Things only you can move forward: approvals from others, then your own required training.
	const needsYou: IHomeListItem[] = [
		...leaveRequests
			.filter(
				(request) => request.status === 'Pending' && !isMine(request.employee),
			)
			.map((request) => ({
				key: request.id,
				title: `${request.type} leave to approve`,
				detail: `HR · ${request.employee}, from ${formatDate(request.from)}`,
				to: '/hr',
			})),
		...claims
			.filter(
				(claim) => claim.status === 'Pending' && !isMine(claim.submittedBy),
			)
			.map((claim) => ({
				key: claim.id,
				title: claim.purpose,
				detail: `Expenses · ${claim.submittedBy}, ${claim.amount.toLocaleString()}`,
				to: '/expenses',
			})),
		...unfinishedCourses
			.filter((course) => course.type === 'Required')
			.map((course) => ({
				key: course.id,
				title: `Finish ${course.title}`,
				detail: course.dueDate
					? `Courses · required, due ${formatDate(course.dueDate)}`
					: 'Courses · required',
				to: `/courses/${course.id}`,
			})),
	];

	const myTickets = tickets
		.filter((ticket) => isMine(ticket.requester))
		.map((ticket) => ({
			key: String(ticket.id),
			title: ticket.subject,
			detail: `TKT-${ticket.id} · ${ticket.assignee}`,
			aside: statusDot(ticket.status),
		}));

	const myRequests = [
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
	];

	const myCourses = unfinishedCourses
		.filter(
			(course) =>
				course.type !== 'Required' && course.completedLessons.length > 0,
		)
		.map((course) => ({
			key: course.id,
			title: course.title,
			detail: `${course.completedLessons.length} of ${course.lessons.length} lessons done`,
			to: `/courses/${course.id}`,
		}));

	const myEquipment = assets
		.filter((asset) => isMine(asset.holder))
		.map((asset) => ({ key: asset.tag, title: asset.name, detail: asset.tag }));

	return (
		<>
			<PageHeaderComponent
				title={`Good morning, ${currentUser.firstName}`}
				actionLabel="Raise a ticket"
				onAction={() => navigate('/help-desk')}
			>
				<ButtonComponent onClick={() => navigate('/hr')}>
					Request leave
				</ButtonComponent>
				<ButtonComponent onClick={() => navigate('/expenses')}>
					Claim an expense
				</ButtonComponent>
			</PageHeaderComponent>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
				<HomeSectionLayoutComponent title="Needs you" className="xl:col-span-2">
					<HomeListComponent
						items={needsYou}
						emptyMessage="You are all caught up."
					/>
				</HomeSectionLayoutComponent>
				<HomeSectionLayoutComponent title="Today">
					<HomeListComponent
						emptyMessage="Nothing in your diary."
						items={dummyAgenda.map((entry) => ({
							key: entry.time,
							title: entry.title,
							detail: entry.time,
						}))}
					/>
				</HomeSectionLayoutComponent>

				<HomeSectionLayoutComponent title="My tickets" to="/help-desk">
					<HomeListComponent
						items={myTickets}
						emptyMessage="You have no tickets."
					/>
				</HomeSectionLayoutComponent>
				<HomeSectionLayoutComponent title="My requests">
					<HomeListComponent
						items={myRequests}
						emptyMessage="You have not asked for anything."
					/>
				</HomeSectionLayoutComponent>
				<HomeSectionLayoutComponent title="Continue learning" to="/courses">
					<HomeListComponent
						items={myCourses}
						emptyMessage="No courses in progress."
					/>
				</HomeSectionLayoutComponent>

				<HomeSectionLayoutComponent title="Announcements">
					<HomeListComponent
						emptyMessage="No announcements."
						items={dummyAnnouncements.map((announcement) => ({
							key: announcement.title,
							...announcement,
						}))}
					/>
				</HomeSectionLayoutComponent>
				<HomeSectionLayoutComponent title="Coming up">
					<HomeListComponent
						emptyMessage="Nothing scheduled."
						items={[
							...dummyEvents.map((event) => ({
								key: event.title,
								title: event.title,
								detail: `${formatDate(event.date)} · ${event.detail}`,
							})),
							...dummyOutToday.map((person) => ({
								key: person.name,
								title: person.name,
								detail: `Out today · ${person.reason}`,
							})),
						]}
					/>
				</HomeSectionLayoutComponent>
				<HomeSectionLayoutComponent title="My equipment" to="/assets">
					<HomeListComponent
						items={myEquipment}
						emptyMessage="Nothing is assigned to you."
					/>
				</HomeSectionLayoutComponent>
			</div>
		</>
	);
}
