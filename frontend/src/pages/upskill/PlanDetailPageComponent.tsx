import { useState } from 'react';
import { useParams } from 'react-router';

import { controlClassNames } from '@/components/forms/control-class-names';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { CheckInListComponent } from '@/components/upskill/CheckInListComponent';
import { PlanStageComponent } from '@/components/upskill/PlanStageComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { rhythms, type CheckInRhythm, type IPlan } from '@/data/upskill';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { useAlertStore } from '@/store/alert.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useUpskillStore } from '@/store/upskill.store';
import { useUsersStore } from '@/store/users.store';

/** The owner shapes a draft here; their reporting manager approves it or sends it back. */
function PlanViewComponent({ plan }: { plan: IPlan }) {
	const currentUser = useCurrentUser();
	const {
		checkIns,
		updatePlan,
		submitPlan,
		approvePlan,
		sendPlanBack,
		toggleMilestone,
	} = useUpskillStore();
	const users = useUsersStore((state) => state.users);
	const canApprovePlans = useCanView([
		DefinedUserPermissions.learning.approvePlan,
	]);
	const [isSendBackOpen, setIsSendBackOpen] = useState(false);
	const [comment, setComment] = useState('');

	const owner = users.find((user) => user.email === plan.ownerEmail);
	const manager = users.find((user) => user.email === owner?.managerEmail);
	const isOwner = plan.ownerEmail === currentUser.email;
	const isTheirManager = owner?.managerEmail === currentUser.email;
	const isEditable =
		isOwner && (plan.stage === 'Draft' || plan.stage === 'Sent back');
	const isDecision =
		plan.stage === 'Waiting for approval' && isTheirManager && canApprovePlans;
	const isReady =
		plan.title.trim() &&
		plan.milestones.every((milestone) => milestone.title.trim());

	const setMilestones = (milestones: IPlan['milestones']) =>
		updatePlan(plan.id, { milestones });

	return (
		<>
			<PageHeaderComponent
				title={isOwner ? 'Your plan' : `${owner?.name ?? ''}'s plan`}
			>
				<ButtonLinkComponent
					size="compact"
					to={isOwner ? '/upskill/plans' : '/upskill/team'}
				>
					Back
				</ButtonLinkComponent>
				{isEditable && (
					<ButtonComponent
						size="compact"
						variant="primary"
						disabled={!manager || !isReady}
						onClick={() => {
							submitPlan(plan.id);
							useAlertStore.getState().showSuccess(`Sent to ${manager?.name}`);
						}}
					>
						Send for approval
					</ButtonComponent>
				)}
				{isDecision && (
					<>
						<ButtonComponent
							size="compact"
							onClick={() => setIsSendBackOpen(true)}
						>
							Send back
						</ButtonComponent>
						<ButtonComponent
							size="compact"
							variant="primary"
							onClick={() => {
								approvePlan(plan.id);
								useAlertStore.getState().showSuccess('Plan approved');
							}}
						>
							Approve plan
						</ButtonComponent>
					</>
				)}
			</PageHeaderComponent>
			<div className="flex flex-wrap items-center gap-4">
				<PlanStageComponent stage={plan.stage} />
				{isEditable && !manager && (
					<span className="text-danger">
						No reporting manager is set for you. Ask an Admin to set one.
					</span>
				)}
				{plan.stage === 'Waiting for approval' && !isDecision && (
					<span className="text-mute">
						Waiting for {manager?.name ?? 'a manager'}
					</span>
				)}
			</div>
			{plan.comment && (
				<CardLayoutComponent variant="accent">
					<p>Your manager asked for changes: {plan.comment}</p>
				</CardLayoutComponent>
			)}

			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					{isEditable ? (
						<>
							<label className="flex flex-col gap-1.5 text-sm text-mute">
								Plan title
								<input
									value={plan.title}
									onChange={(event) =>
										updatePlan(plan.id, { title: event.target.value })
									}
									className={controlClassNames(!plan.title.trim())}
								/>
							</label>
							<label className="flex flex-col gap-1.5 text-sm text-mute">
								Check in
								<select
									value={plan.rhythm}
									onChange={(event) =>
										updatePlan(plan.id, {
											rhythm: event.target.value as CheckInRhythm,
										})
									}
									className={controlClassNames(false)}
								>
									{rhythms.map((rhythm) => (
										<option key={rhythm}>{rhythm}</option>
									))}
								</select>
							</label>
						</>
					) : (
						<div>
							<h2 className="text-[32px] leading-tight font-light">
								{plan.title}
							</h2>
							<p className="text-mute">Check in {plan.rhythm.toLowerCase()}</p>
						</div>
					)}
					<h3 className="text-xl font-light">Weekly milestones</h3>
					<ol className="flex flex-col gap-2.5">
						{plan.milestones.map((milestone, index) => (
							<li key={index} className="flex items-center gap-3">
								<span className="w-16 shrink-0 text-[13px] text-mute">
									Week {milestone.week}
								</span>
								{isEditable ? (
									<>
										<input
											aria-label={`Milestone ${index + 1}`}
											value={milestone.title}
											onChange={(event) =>
												setMilestones(
													plan.milestones.map((item, position) =>
														position === index
															? { ...item, title: event.target.value }
															: item,
													),
												)
											}
											className={controlClassNames(!milestone.title.trim())}
										/>
										<ButtonComponent
											variant="link"
											disabled={plan.milestones.length === 1}
											onClick={() =>
												setMilestones(
													plan.milestones.filter(
														(_, position) => position !== index,
													),
												)
											}
										>
											Remove
										</ButtonComponent>
									</>
								) : (
									<label className="flex flex-1 items-center gap-3">
										<input
											type="checkbox"
											checked={milestone.isDone}
											disabled={!isOwner || plan.stage !== 'Active'}
											onChange={() => toggleMilestone(plan.id, index)}
											className="size-5 accent-accent"
										/>
										{milestone.title}
									</label>
								)}
							</li>
						))}
					</ol>
					{isEditable && (
						<ButtonComponent
							className="self-start"
							onClick={() =>
								setMilestones([
									...plan.milestones,
									{
										week: (plan.milestones.at(-1)?.week ?? 0) + 1,
										title: '',
										isDone: false,
									},
								])
							}
						>
							Add a milestone
						</ButtonComponent>
					)}
				</CardLayoutComponent>
				<div className="flex flex-col gap-5">
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Courses and resources</h2>
						<ul className="flex flex-col divide-y divide-rule">
							{plan.resources.map((resource) => (
								<li key={resource} className="py-2.5">
									{resource}
								</li>
							))}
						</ul>
					</CardLayoutComponent>
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Check-ins</h2>
						<CheckInListComponent
							checkIns={checkIns.filter((item) => item.targetId === plan.id)}
						/>
					</CardLayoutComponent>
				</div>
			</div>

			<DialogLayoutComponent
				title="Send it back"
				isOpen={isSendBackOpen}
				onClose={() => setIsSendBackOpen(false)}
			>
				<label className="mb-4 flex flex-col gap-1.5 text-sm text-mute">
					What should change?
					<textarea
						rows={3}
						value={comment}
						onChange={(event) => setComment(event.target.value)}
						className={controlClassNames(false)}
					/>
				</label>
				<ButtonComponent
					variant="primary"
					disabled={!comment.trim()}
					onClick={() => {
						sendPlanBack(plan.id, comment.trim());
						setIsSendBackOpen(false);
						useAlertStore.getState().showSuccess('Sent back with your comment');
					}}
				>
					Send back
				</ButtonComponent>
			</DialogLayoutComponent>
		</>
	);
}

export function PlanDetailPageComponent() {
	const { planId } = useParams();
	const currentUser = useCurrentUser();
	const plan = useUpskillStore((state) =>
		state.plans.find((item) => item.id === planId),
	);
	const users = useUsersStore((state) => state.users);
	const canViewAll = useCanView([DefinedUserPermissions.learning.viewAll]);

	// Yours, a direct report's, or you may see everyone's.
	const owner = users.find((user) => user.email === plan?.ownerEmail);
	const maySee =
		plan &&
		(plan.ownerEmail === currentUser.email ||
			owner?.managerEmail === currentUser.email ||
			canViewAll);

	return maySee ? <PlanViewComponent plan={plan} /> : <NotFoundPageComponent />;
}
