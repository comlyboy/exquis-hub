import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { CheckIcon, CloseIcon } from '@/components/ui/icons';
import { dummyNewStarters, type ILeaveRequest } from '@/data/hr';
import { DefinedUserPermissions } from '@/data/permissions';
import { useLeaveScope } from '@/hooks/useLeaveScope';
import { formatDate } from '@/lib/format';
import { dayCount, overlaps } from '@/lib/leave';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';

function rangeLabel(request: ILeaveRequest) {
	return request.from === request.to
		? formatDate(request.from)
		: `${formatDate(request.from)} to ${formatDate(request.to)}`;
}

/**
 * What the person has to act on or know about, at the top because it is what they came for. It shows nothing when
 * nothing needs them: approvals for whoever may decide, unfinished onboarding for HR, and an answer that went against
 * their own request.
 */
export function NeedsAttentionComponent() {
	const currentUser = useCurrentUser();
	const decide = useLeaveStore((state) => state.decide);
	const { allRequests, canDecide, users } = useLeaveScope();
	const canViewOnboarding = useCanView([
		DefinedUserPermissions.onboarding.view,
	]);

	const toDecide = allRequests.filter(
		(request) => request.status === 'Pending' && canDecide(request),
	);
	const rejectedMine = allRequests.filter(
		(request) =>
			request.employee === currentUser.name && request.status === 'Rejected',
	);
	const unfinishedStarters = canViewOnboarding
		? dummyNewStarters.filter((starter) =>
				starter.steps.some((step) => !step.isDone),
			)
		: [];

	/** Others in the same department who are also off then, so a manager sees a clash before approving. */
	const clashWith = (request: ILeaveRequest) => {
		const department = users.find(
			(user) => user.name === request.employee,
		)?.department;
		if (!department) return [];
		return allRequests
			.filter(
				(other) =>
					other.id !== request.id &&
					other.status !== 'Rejected' &&
					overlaps(other, request) &&
					users.find((user) => user.name === other.employee)?.department ===
						department,
			)
			.map((other) => other.employee);
	};

	if (toDecide.length + rejectedMine.length + unfinishedStarters.length === 0) {
		return null;
	}

	return (
		<section
			aria-label="Needs your attention"
			className="flex flex-col gap-2 rounded-[20px] bg-accent p-4 text-on-accent"
		>
			<h2 className="px-2 text-base font-medium">Needs your attention</h2>
			<ul className="flex flex-col gap-2">
				{toDecide.map((request) => {
					const clashes = clashWith(request);
					return (
						<li
							key={request.id}
							className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-on-accent px-4 py-2"
						>
							<span className="min-w-0 text-sm">
								<b className="font-medium">{request.employee}</b> asks for{' '}
								{dayCount(request.from, request.to)}{' '}
								{dayCount(request.from, request.to) === 1 ? 'day' : 'days'} of{' '}
								{request.type.toLowerCase()} leave, {rangeLabel(request)}
								{clashes.length > 0 && (
									<span className="block text-xs">
										Also off then: {clashes.join(', ')}
									</span>
								)}
							</span>
							<span className="flex gap-2">
								<IconButtonComponent
									variant="onAccent"
									size="small"
									label={`Reject ${request.employee}'s leave`}
									icon={CloseIcon}
									onClick={() => decide(request.id, 'Rejected')}
								/>
								<IconButtonComponent
									variant="solid"
									size="small"
									label={`Approve ${request.employee}'s leave`}
									icon={CheckIcon}
									onClick={() => decide(request.id, 'Approved')}
								/>
							</span>
						</li>
					);
				})}
				{unfinishedStarters.map((starter) => {
					const done = starter.steps.filter((step) => step.isDone).length;
					return (
						<li
							key={starter.name}
							className="rounded-[14px] border border-on-accent px-4 py-2 text-sm"
						>
							<b className="font-medium">{starter.name}</b> starts{' '}
							{formatDate(starter.startDate)}: {done} of {starter.steps.length}{' '}
							onboarding steps done.{' '}
							<a href="#new-starters" className="underline">
								See the checklist
							</a>
						</li>
					);
				})}
				{rejectedMine.map((request) => (
					<li
						key={request.id}
						className="rounded-[14px] border border-on-accent px-4 py-2 text-sm"
					>
						Your {request.type.toLowerCase()} leave for {rangeLabel(request)}{' '}
						was not approved.
					</li>
				))}
			</ul>
		</section>
	);
}
