import {
	type CheckInRhythm,
	type IAssignment,
	type ICheckIn,
	type IPlan,
} from '@/data/upskill';
import { addDays, todayIso } from '@/lib/dates';

const rhythmDays: Record<CheckInRhythm, number> = {
	Daily: 1,
	Weekly: 7,
	'Every two weeks': 14,
};

/** When the next check-in on an active plan is due, counted from the last one. */
export function checkInStatus(plan: IPlan, checkIns: ICheckIn[]) {
	const last = checkIns
		.filter((checkIn) => checkIn.targetId === plan.id)
		.map((checkIn) => checkIn.createdAt)
		.sort()
		.at(-1);
	const nextDue = addDays(
		last ?? plan.approvedAt ?? todayIso(),
		rhythmDays[plan.rhythm],
	);
	return { last, nextDue, isOverdue: nextDue < todayIso() };
}

export function isAssignmentOverdue(assignment: IAssignment) {
	return assignment.status !== 'Completed' && assignment.deadline < todayIso();
}

export interface IInterviewAnswers {
	currentRole: string;
	level: string;
	skills: string;
	goal: string;
	hoursPerWeek: string;
	rhythm: string;
}

/**
 * The built-in plan builder: turns interview answers into a draft. It is only a starting point,
 * and the person edits it before sending it to their manager.
 */
export function buildPlan({
	level,
	skills,
	goal,
	hoursPerWeek,
	rhythm,
}: IInterviewAnswers) {
	const topic = goal.trim() || 'your goal';
	const firstSkill = skills.split(',')[0]?.trim();
	const titles = [
		level === 'Beginner'
			? `Learn the basics of ${topic}`
			: `Find your gaps in ${topic}`,
		firstSkill
			? `Build on ${firstSkill} towards ${topic}`
			: `Study the core ideas of ${topic}`,
		`Practise ${topic} on a real task`,
		'Share what you learned with your team',
	];
	// More time each week means the same topics in fewer weeks.
	const weeksEach = Number(hoursPerWeek) >= 5 ? 1 : 2;

	return {
		title: `Grow into ${topic}`,
		rhythm: (rhythm || 'Weekly') as CheckInRhythm,
		milestones: titles.map((title, index) => ({
			week: index * weeksEach + 1,
			title,
			isDone: false,
		})),
		resources: [
			`An introductory course on ${topic}`,
			`A mentor who already does ${topic}`,
		],
	};
}
