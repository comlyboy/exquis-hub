import { Link } from 'react-router';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PlanStageComponent } from '@/components/upskill/PlanStageComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import { checkInStatus, isAssignmentOverdue } from '@/lib/upskill';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';
import { useUsersStore } from '@/store/users.store';

/** A manager's direct reports; those who may see all learning see everyone. */
export function TeamPageComponent() {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const { plans, checkIns, assignments } = useUpskillStore();
	const canViewAll = useCanView([DefinedUserPermissions.learning.viewAll]);

	const reports = users.filter(
		(user) => user.managerEmail === currentUser.email,
	);
	const others = canViewAll
		? users.filter(
				(user) =>
					user.email !== currentUser.email &&
					user.managerEmail !== currentUser.email,
			)
		: [];

	const personCard = (user: (typeof users)[number]) => {
		const theirs = plans.filter((plan) => plan.ownerEmail === user.email);
		const active = theirs.find((plan) => plan.stage === 'Active');
		const waiting = theirs.find(
			(plan) => plan.stage === 'Waiting for approval',
		);
		const status = active && checkInStatus(active, checkIns);
		const courses = assignments.filter(
			(item) => item.assigneeEmail === user.email,
		);

		return (
			<CardLayoutComponent key={user.email}>
				<div>
					<h3 className="text-2xl font-light">{user.name}</h3>
					<p className="text-mute">{user.jobTitle}</p>
				</div>
				{active ? (
					<p>
						<Link
							to={`/upskill/plans/${active.id}`}
							className="text-link underline"
						>
							{active.title}
						</Link>
					</p>
				) : (
					<p className="text-mute">No active plan</p>
				)}
				{status && (
					<p className={status.isOverdue ? 'font-medium text-danger' : ''}>
						Last check-in {status.last ? formatDate(status.last) : 'none'}
						{status.isOverdue && ' · overdue'}
					</p>
				)}
				<ul className="flex flex-col divide-y divide-rule text-sm">
					{courses.map((course) => (
						<li key={course.id} className="flex justify-between gap-3 py-2">
							<span>{course.title}</span>
							<span
								className={
									isAssignmentOverdue(course) ? 'text-danger' : 'text-mute'
								}
							>
								{isAssignmentOverdue(course) ? 'Overdue' : course.status}
							</span>
						</li>
					))}
				</ul>
				{waiting && (
					<Link
						to={`/upskill/plans/${waiting.id}`}
						className="mt-auto flex items-center justify-between gap-3 rounded-full bg-accent px-6 py-3 font-medium text-on-accent"
					>
						Review their plan
						<PlanStageComponent stage={waiting.stage} />
					</Link>
				)}
			</CardLayoutComponent>
		);
	};

	return (
		<>
			<UpskillHeaderComponent title="Team" />
			<section aria-label="Direct reports" className="flex flex-col gap-4">
				<h2 className="text-2xl font-light">Your direct reports</h2>
				{reports.length === 0 ? (
					<p className="text-mute">Nobody reports to you.</p>
				) : (
					<div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
						{reports.map(personCard)}
					</div>
				)}
			</section>
			{others.length > 0 && (
				<section aria-label="Everyone else" className="flex flex-col gap-4">
					<h2 className="text-2xl font-light">Everyone else</h2>
					<div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
						{others.map(personCard)}
					</div>
				</section>
			)}
		</>
	);
}
