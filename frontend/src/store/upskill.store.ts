import { create } from 'zustand';

import {
	dummyAssignments,
	dummyCheckIns,
	dummyPlans,
	type IAssignment,
	type ICheckIn,
	type IPlan,
} from '@/data/upskill';
import { todayIso } from '@/lib/dates';

type PlanDetails = Pick<IPlan, 'title' | 'rhythm' | 'milestones' | 'resources'>;

interface IUpskillStore {
	plans: IPlan[];
	checkIns: ICheckIn[];
	assignments: IAssignment[];
	/** Returns the new draft's id. */
	createDraft: (ownerEmail: string, details: PlanDetails) => string;
	updatePlan: (planId: string, details: Partial<PlanDetails>) => void;
	submitPlan: (planId: string) => void;
	approvePlan: (planId: string) => void;
	sendPlanBack: (planId: string, comment: string) => void;
	toggleMilestone: (planId: string, index: number) => void;
	addCheckIn: (checkIn: Omit<ICheckIn, 'id' | 'createdAt'>) => void;
	completeAssignment: (assignmentId: string) => void;
	assignCourse: (
		assigneeEmails: string[],
		course: Pick<IAssignment, 'title' | 'description' | 'link' | 'deadline'>,
	) => void;
}

export const useUpskillStore = create<IUpskillStore>((set) => {
	const changePlan = (
		planId: string,
		change: (plan: IPlan) => Partial<IPlan>,
	) =>
		set(({ plans }) => ({
			plans: plans.map((plan) =>
				plan.id === planId ? { ...plan, ...change(plan) } : plan,
			),
		}));

	return {
		plans: dummyPlans,
		checkIns: dummyCheckIns,
		assignments: dummyAssignments,
		createDraft: (ownerEmail, details) => {
			const id = crypto.randomUUID();
			set(({ plans }) => ({
				plans: [{ ...details, id, ownerEmail, stage: 'Draft' }, ...plans],
			}));
			return id;
		},
		updatePlan: (planId, details) => changePlan(planId, () => details),
		submitPlan: (planId) =>
			changePlan(planId, () => ({
				stage: 'Waiting for approval',
				comment: undefined,
			})),
		// Only one active plan per person: the one it replaces moves to history.
		approvePlan: (planId) =>
			set(({ plans }) => {
				const approved = plans.find((plan) => plan.id === planId);
				return {
					plans: plans.map((plan) => {
						if (plan.id === planId)
							return { ...plan, stage: 'Active', approvedAt: todayIso() };
						const isReplaced =
							plan.ownerEmail === approved?.ownerEmail &&
							plan.stage === 'Active';
						return isReplaced ? { ...plan, stage: 'History' } : plan;
					}),
				};
			}),
		sendPlanBack: (planId, comment) =>
			changePlan(planId, () => ({ stage: 'Sent back', comment })),
		toggleMilestone: (planId, index) =>
			changePlan(planId, (plan) => ({
				milestones: plan.milestones.map((milestone, position) =>
					position === index
						? { ...milestone, isDone: !milestone.isDone }
						: milestone,
				),
			})),
		addCheckIn: (checkIn) =>
			set(({ checkIns, assignments }) => ({
				checkIns: [
					{ ...checkIn, id: crypto.randomUUID(), createdAt: todayIso() },
					...checkIns,
				],
				// A first update on a course starts it; only "mark complete" closes it.
				assignments: assignments.map((assignment) =>
					assignment.id === checkIn.targetId &&
					assignment.status === 'Not started'
						? { ...assignment, status: 'In progress' }
						: assignment,
				),
			})),
		completeAssignment: (assignmentId) =>
			set(({ assignments }) => ({
				assignments: assignments.map((assignment) =>
					assignment.id === assignmentId
						? { ...assignment, status: 'Completed' }
						: assignment,
				),
			})),
		assignCourse: (assigneeEmails, course) =>
			set(({ assignments }) => ({
				assignments: [
					...assigneeEmails.map((assigneeEmail) => ({
						...course,
						assigneeEmail,
						id: crypto.randomUUID(),
						status: 'Not started' as const,
					})),
					...assignments,
				],
			})),
	};
});
