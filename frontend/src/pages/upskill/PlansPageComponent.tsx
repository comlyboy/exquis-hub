import { Link, useNavigate } from 'react-router';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { PlanStageComponent } from '@/components/upskill/PlanStageComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { type IPlan, type PlanStage } from '@/data/upskill';
import { useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';

const groups: { title: string; stages: PlanStage[] }[] = [
	{ title: 'Active', stages: ['Active'] },
	{
		title: 'Drafts and waiting',
		stages: ['Draft', 'Waiting for approval', 'Sent back'],
	},
	{ title: 'History', stages: ['History'] },
];

function PlanCardComponent({ plan }: { plan: IPlan }) {
	return (
		<CardLayoutComponent>
			<PlanStageComponent stage={plan.stage} />
			<h3 className="text-2xl leading-tight font-light">
				<Link to={`/upskill/plans/${plan.id}`} className="hover:text-link">
					{plan.title}
				</Link>
			</h3>
			<SegmentsComponent
				done={plan.milestones.filter((milestone) => milestone.isDone).length}
				total={plan.milestones.length}
			/>
			<p className="mt-auto text-mute">Check in {plan.rhythm.toLowerCase()}</p>
		</CardLayoutComponent>
	);
}

export function PlansPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const plans = useUpskillStore((state) => state.plans);
	const mine = plans.filter((plan) => plan.ownerEmail === currentUser.email);

	return (
		<>
			<UpskillHeaderComponent
				title="Plans"
				actionLabel="Start a new interview"
				onAction={() => navigate('/upskill/interview')}
			/>
			{groups.map((group) => {
				const shown = mine.filter((plan) => group.stages.includes(plan.stage));
				return (
					<section key={group.title} className="flex flex-col gap-4">
						<h2 className="text-2xl font-light">{group.title}</h2>
						{shown.length === 0 ? (
							<p className="text-mute">Nothing here.</p>
						) : (
							<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
								{shown.map((plan) => (
									<PlanCardComponent key={plan.id} plan={plan} />
								))}
							</div>
						)}
					</section>
				);
			})}
		</>
	);
}
