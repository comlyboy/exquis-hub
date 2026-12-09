import { Link } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { HomeSectionLayoutComponent } from '@/components/home/HomeSectionLayoutComponent';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { formatDate } from '@/lib/format';
import { checkInStatus } from '@/lib/upskill';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';

/** Your active learning plan and when to check in next. */
export function MyLearningComponent() {
	const currentUser = useCurrentUser();
	const { plans, checkIns } = useUpskillStore();
	const plan = plans.find(
		(item) => item.ownerEmail === currentUser.email && item.stage === 'Active',
	);
	const status = plan && checkInStatus(plan, checkIns);
	const focus = plan?.milestones.find((milestone) => !milestone.isDone);

	return (
		<HomeSectionLayoutComponent title="My learning" to="/upskill">
			{plan && status ? (
				<>
					<p className="text-lg">{plan.title}</p>
					<SegmentsComponent
						done={
							plan.milestones.filter((milestone) => milestone.isDone).length
						}
						total={plan.milestones.length}
					/>
					{focus && <p className="text-mute">Focus this week: {focus.title}</p>}
					<p
						className={parseClassnames({
							'font-medium text-danger': status.isOverdue,
						})}
					>
						Next check-in {formatDate(status.nextDue)}
						{status.isOverdue && ' (overdue)'}
					</p>
					<Link
						to="/upskill/check-in"
						className="font-medium text-link hover:underline"
					>
						Check in now
					</Link>
				</>
			) : (
				<>
					<p className="text-mute">You have no active plan yet.</p>
					<Link
						to="/upskill/interview"
						className="font-medium text-link hover:underline"
					>
						Take the skill interview
					</Link>
				</>
			)}
		</HomeSectionLayoutComponent>
	);
}
