import { Link, useNavigate } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { CheckInListComponent } from '@/components/upskill/CheckInListComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { formatDate } from '@/lib/format';
import { checkInStatus } from '@/lib/upskill';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';

const actionClasses =
	'rounded-full border border-rule px-6 py-3 font-medium hover:border-ink';

export function UpskillDashboardPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const { plans, checkIns, toggleMilestone } = useUpskillStore();
	const mine = checkIns.filter(
		(checkIn) => checkIn.ownerEmail === currentUser.email,
	);
	const plan = plans.find(
		(item) => item.ownerEmail === currentUser.email && item.stage === 'Active',
	);
	const status = plan && checkInStatus(plan, checkIns);
	// This week's focus: the first things not yet ticked off.
	const focus = plan?.milestones
		.map((milestone, index) => ({ ...milestone, index }))
		.filter((milestone) => !milestone.isDone)
		.slice(0, 2);

	return (
		<>
			<UpskillHeaderComponent
				title="Upskill"
				actionLabel={plan ? 'New check-in' : 'Start skill interview'}
				onAction={() =>
					navigate(plan ? '/upskill/check-in' : '/upskill/interview')
				}
			/>
			{plan && status ? (
				<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
					<CardLayoutComponent>
						<div>
							<p className="text-mute">Your active plan</p>
							<h2 className="text-[32px] leading-tight font-light">
								{plan.title}
							</h2>
						</div>
						<SegmentsComponent
							done={
								plan.milestones.filter((milestone) => milestone.isDone).length
							}
							total={plan.milestones.length}
						/>
						<h3 className="text-xl font-light">Focus this week</h3>
						<ul className="flex flex-col gap-2.5">
							{focus?.map((milestone) => (
								<li key={milestone.title}>
									<label className="flex cursor-pointer items-center gap-3 rounded-full border border-rule px-5 py-3">
										<input
											type="checkbox"
											checked={false}
											onChange={() => toggleMilestone(plan.id, milestone.index)}
											className="size-5 accent-accent"
										/>
										{milestone.title}
									</label>
								</li>
							))}
							{focus?.length === 0 && (
								<li className="text-mute">Everything is ticked off.</li>
							)}
						</ul>
						<Link
							to={`/upskill/plans/${plan.id}`}
							className="font-medium text-link hover:underline"
						>
							Open the plan
						</Link>
					</CardLayoutComponent>
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Check-ins</h2>
						<dl className="grid grid-cols-[120px_minmax(0,1fr)] gap-3">
							<dt className="text-mute">How often</dt>
							<dd>{plan.rhythm}</dd>
							<dt className="text-mute">Last one</dt>
							<dd>{status.last ? formatDate(status.last) : 'None yet'}</dd>
							<dt className="text-mute">Next due</dt>
							<dd
								className={parseClassnames({
									'font-medium text-danger': status.isOverdue,
								})}
							>
								{formatDate(status.nextDue)}
								{status.isOverdue && ' (overdue)'}
							</dd>
						</dl>
						<div className="flex flex-wrap gap-2.5">
							<Link to="/upskill/assignments" className={actionClasses}>
								My assignments
							</Link>
							<Link to="/upskill/interview" className={actionClasses}>
								New interview
							</Link>
						</div>
					</CardLayoutComponent>
				</div>
			) : (
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">You have no active plan</h2>
					<p className="text-mute">
						Take the skill interview to get a draft, then send it to your
						manager for approval.
					</p>
					<Link
						to="/upskill/plans"
						className="font-medium text-link hover:underline"
					>
						See your drafts and plans
					</Link>
				</CardLayoutComponent>
			)}
			<CardLayoutComponent>
				<h2 className="text-2xl font-light">Recent check-ins</h2>
				<CheckInListComponent checkIns={mine.slice(0, 4)} />
			</CardLayoutComponent>
		</>
	);
}
