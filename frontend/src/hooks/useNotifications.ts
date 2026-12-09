import { DefinedUserPermissions } from '@/data/permissions';
import { todayIso } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { checkInStatus, isAssignmentOverdue } from '@/lib/upskill';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useNoticesStore } from '@/store/notices.store';
import { useUpskillStore } from '@/store/upskill.store';
import { useUsersStore } from '@/store/users.store';

export interface INotification {
	key: string;
	title: string;
	detail: string;
	to: string;
	/** Stored notices show until opened; the others stay while the work is outstanding. */
	isNew?: boolean;
}

/** What needs your attention, worked out from the records. The server will store and email these. */
export function useNotifications(): INotification[] {
	const currentUser = useCurrentUser();
	const { plans, checkIns, assignments } = useUpskillStore();
	const users = useUsersStore((state) => state.users);
	const canApprove = useCanView([DefinedUserPermissions.learning.approvePlan]);
	const stored = useNoticesStore((state) => state.notices).filter(
		(notice) => notice.recipientEmail === currentUser.email,
	);
	const myPlans = plans.filter((plan) => plan.ownerEmail === currentUser.email);

	return [
		...stored.map((notice) => ({
			key: notice.id,
			title: notice.title,
			detail: notice.detail,
			to: notice.to,
			isNew: !notice.isRead,
		})),
		...myPlans
			.filter((plan) => plan.stage === 'Sent back')
			.map((plan) => ({
				key: `back-${plan.id}`,
				title: 'Your plan was sent back',
				detail: plan.comment ?? plan.title,
				to: `/upskill/plans/${plan.id}`,
			})),
		...myPlans
			.filter((plan) => plan.stage === 'Active')
			.flatMap((plan) => {
				const { nextDue, isOverdue } = checkInStatus(plan, checkIns);
				if (!isOverdue && nextDue !== todayIso()) return [];
				return [
					{
						key: `check-in-${plan.id}`,
						title: isOverdue
							? 'Your check-in is overdue'
							: 'Your check-in is due today',
						detail: plan.title,
						to: '/upskill/check-in',
					},
				];
			}),
		...assignments
			.filter(
				(item) =>
					item.assigneeEmail === currentUser.email &&
					item.status !== 'Completed',
			)
			.map((item) => ({
				key: item.id,
				title: isAssignmentOverdue(item)
					? 'A course is overdue'
					: 'A course was assigned to you',
				detail: `${item.title}, due ${formatDate(item.deadline)}`,
				to: '/upskill/assignments',
			})),
		...plans
			.filter((plan) => {
				const owner = users.find((user) => user.email === plan.ownerEmail);
				return (
					canApprove &&
					plan.stage === 'Waiting for approval' &&
					owner?.managerEmail === currentUser.email
				);
			})
			.map((plan) => ({
				key: `approve-${plan.id}`,
				title: 'A plan is waiting for your approval',
				detail: plan.title,
				to: `/upskill/plans/${plan.id}`,
			})),
	];
}
