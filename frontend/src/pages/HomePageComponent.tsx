import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { ArrowIcon, PlayIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { StatComponent, StatRowComponent } from '@/components/ui/StatComponent';
import { currentUser } from '@/data/current-user';
import { dummyAgenda, dummyNotice } from '@/data/home';
import { useCoursesStore } from '@/store/courses.store';
import { useExpensesStore } from '@/store/expenses.store';
import { useLeaveStore } from '@/store/leave.store';
import { useTicketsStore } from '@/store/tickets.store';

type HomeTab = 'Needs you' | 'My tickets' | 'My claims';

interface IHomeItem {
	reference: string;
	title: string;
	detail: string;
	to: string;
}

export function HomePageComponent() {
	const navigate = useNavigate();
	const [tab, setTab] = useState<HomeTab>('Needs you');
	const leaveRequests = useLeaveStore((state) => state.requests);
	const claims = useExpensesStore((state) => state.claims);
	const tickets = useTicketsStore((state) => state.tickets);
	const courses = useCoursesStore((state) => state.courses);

	const myTickets = tickets.filter(
		(ticket) => ticket.requester === currentUser.fullName,
	);
	const items: Record<HomeTab, IHomeItem[]> = {
		'Needs you': [
			...leaveRequests
				.filter(
					(request) =>
						request.status === 'Pending' &&
						request.employee !== currentUser.fullName,
				)
				.map((request) => ({
					reference: request.id,
					title: `${request.type} leave to approve`,
					detail: request.employee,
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
					title: claim.purpose,
					detail: `${claim.submittedBy}, ${claim.amount.toLocaleString()}`,
					to: '/expenses',
				})),
		],
		'My tickets': myTickets.map((ticket) => ({
			reference: `TKT-${ticket.id}`,
			title: ticket.subject,
			detail: ticket.status,
			to: '/help-desk',
		})),
		'My claims': claims
			.filter((claim) => claim.submittedBy === currentUser.fullName)
			.map((claim) => ({
				reference: claim.id,
				title: claim.purpose,
				detail: claim.status,
				to: '/expenses',
			})),
	};

	const required = courses.filter((course) => course.type === 'Required');
	const requiredLessons = required.reduce(
		(total, course) => total + course.lessons.length,
		0,
	);
	const doneLessons = required.reduce(
		(total, course) => total + course.completedLessons.length,
		0,
	);
	const nextCourse = courses.find(
		(course) => course.completedLessons.length < course.lessons.length,
	);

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
			</PageHeaderComponent>
			<StatRowComponent
				stats={[
					{ label: 'Waiting for you', value: items['Needs you'].length },
					{
						label: 'My open tickets',
						value: myTickets.filter((ticket) => ticket.status !== 'Resolved')
							.length,
					},
					{ label: 'My claims', value: items['My claims'].length },
					{
						label: 'Required training',
						value: requiredLessons
							? Math.round((doneLessons / requiredLessons) * 100)
							: 0,
						unit: '%',
					},
				]}
			/>
			<div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					<FilterTabsComponent
						label="Your items"
						value={tab}
						onChange={setTab}
						tabs={(Object.keys(items) as HomeTab[]).map((value) => ({
							value,
							count: items[value].length,
						}))}
					/>
					<ul className="flex flex-col gap-3">
						{items[tab].map((item) => (
							<li key={item.reference}>
								<Link
									to={item.to}
									className="flex items-center gap-4 rounded-[40px] border border-rule py-3 pr-3 pl-6 hover:border-ink"
								>
									<span className="flex min-w-0 flex-1 flex-col">
										<span className="truncate text-lg">{item.title}</span>
										<span className="text-[13px] text-mute">
											{item.reference} · {item.detail}
										</span>
									</span>
									<span className="grid size-12 shrink-0 place-items-center rounded-full bg-invert text-on-invert">
										<ArrowIcon className="size-5" />
									</span>
								</Link>
							</li>
						))}
						{items[tab].length === 0 && (
							<li className="text-mute">You are all caught up.</li>
						)}
					</ul>
				</CardLayoutComponent>
				{nextCourse && (
					<CardLayoutComponent variant="accent">
						<div className="flex justify-between gap-3">
							<h2 className="text-[34px] leading-[1.15] font-light">
								{nextCourse.title}
							</h2>
							<Link
								to={`/courses/${nextCourse.id}`}
								aria-label={`Resume ${nextCourse.title}`}
								className="grid size-14 shrink-0 place-items-center rounded-full bg-on-accent text-chip"
							>
								<PlayIcon className="size-5" />
							</Link>
						</div>
						<div className="flex flex-wrap gap-2.5">
							{nextCourse.lessons
								.filter(
									(_, index) => !nextCourse.completedLessons.includes(index),
								)
								.slice(0, 3)
								.map((lesson) => (
									<ChipComponent key={lesson} title={lesson} detail="To do" />
								))}
						</div>
						<StatComponent
							size="panel"
							label="Lessons done"
							value={nextCourse.completedLessons.length}
							unit={`of ${nextCourse.lessons.length}`}
						/>
					</CardLayoutComponent>
				)}
			</div>
			<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Today</h2>
					<dl className="grid grid-cols-[70px_minmax(0,1fr)] gap-3">
						{dummyAgenda.map((entry) => (
							<div key={entry.time} className="contents">
								<dt className="text-mute">{entry.time}</dt>
								<dd>{entry.title}</dd>
							</div>
						))}
					</dl>
				</CardLayoutComponent>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Noticeboard</h2>
					<p className="text-xl">{dummyNotice.headline}</p>
					<p className="text-mute">{dummyNotice.detail}</p>
				</CardLayoutComponent>
			</div>
		</>
	);
}
