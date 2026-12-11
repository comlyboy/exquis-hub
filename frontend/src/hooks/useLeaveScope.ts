import { useMemo } from 'react';

import { type ILeaveRequest } from '@/data/hr';
import { DefinedUserPermissions } from '@/data/permissions';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';
import { useUsersStore } from '@/store/users.store';

export type LeaveScope = 'everyone' | 'team' | 'me';

/**
 * Whose leave the person sees, which is what makes the HR page differ by who is looking:
 * HR (may see everyone's leave) sees everyone, a manager sees their direct reports and themselves, anyone else
 * sees only their own.
 */
export function useLeaveScope() {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const allRequests = useLeaveStore((state) => state.requests);
	const canViewAll = useCanView([DefinedUserPermissions.leave.viewAll]);
	const canApprove = useCanView([DefinedUserPermissions.leave.approve]);

	return useMemo(() => {
		const reports = users.filter(
			(user) =>
				user.managerEmail === currentUser.email &&
				user.status !== 'Deactivated',
		);
		const scope: LeaveScope = canViewAll
			? 'everyone'
			: reports.length > 0
				? 'team'
				: 'me';
		const namesInScope = new Set([
			currentUser.name,
			...reports.map((report) => report.name),
		]);
		const requests: ILeaveRequest[] =
			scope === 'everyone'
				? allRequests
				: allRequests.filter((request) =>
						scope === 'team'
							? namesInScope.has(request.employee)
							: request.employee === currentUser.name,
					);
		/** Approving needs the permission, and is for someone else's request within sight. */
		const canDecide = (request: ILeaveRequest) =>
			canApprove &&
			request.employee !== currentUser.name &&
			(scope === 'everyone' || namesInScope.has(request.employee));
		return {
			scope,
			scopeLabel:
				scope === 'everyone'
					? 'Everyone'
					: scope === 'team'
						? 'Your team'
						: 'You',
			requests,
			canDecide,
			users,
			allRequests,
		};
	}, [allRequests, canApprove, canViewAll, currentUser, users]);
}
