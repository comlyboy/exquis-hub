import { Link } from 'react-router';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { AssignmentStatusComponent } from '@/components/upskill/PlanStageComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { formatDate } from '@/lib/format';
import { isAssignmentOverdue } from '@/lib/upskill';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';

/** Courses HR has assigned to you. A course closes only when you mark it complete. */
export function AssignmentsPageComponent() {
	const currentUser = useCurrentUser();
	const { assignments, completeAssignment } = useUpskillStore();
	const mine = assignments.filter(
		(item) => item.assigneeEmail === currentUser.email,
	);

	return (
		<>
			<UpskillHeaderComponent title="My assignments" />
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
				{mine.map((assignment) => (
					<CardLayoutComponent key={assignment.id}>
						<AssignmentStatusComponent
							status={assignment.status}
							isOverdue={isAssignmentOverdue(assignment)}
						/>
						<h2 className="text-2xl leading-tight font-light">
							{assignment.title}
						</h2>
						<p className="text-mute">{assignment.description}</p>
						<p>Due {formatDate(assignment.deadline)}</p>
						<a
							href={assignment.link}
							target="_blank"
							rel="noopener noreferrer nofollow"
							className="font-medium text-link hover:underline"
						>
							Open the course
						</a>
						{assignment.status !== 'Completed' && (
							<div className="mt-auto flex flex-wrap gap-2.5">
								<Link
									to={`/upskill/check-in?target=${assignment.id}`}
									className="rounded-full border border-rule px-6 py-3 font-medium hover:border-ink"
								>
									Post an update
								</Link>
								<ButtonComponent
									variant="primary"
									onClick={() => {
										completeAssignment(assignment.id);
										useAlertStore.getState().showSuccess('Marked complete');
									}}
								>
									Mark complete
								</ButtonComponent>
							</div>
						)}
					</CardLayoutComponent>
				))}
				{mine.length === 0 && (
					<p className="text-mute">No courses have been assigned to you.</p>
				)}
			</div>
		</>
	);
}
