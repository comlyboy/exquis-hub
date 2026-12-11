import { useState } from 'react';

import { AvatarComponent } from '@/components/ui/AvatarComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { AlertIcon } from '@/components/ui/icons';
import { dummyNewStarters, type ILeaveRequest } from '@/data/hr';
import { DefinedUserPermissions } from '@/data/permissions';
import { useLeaveScope } from '@/hooks/useLeaveScope';
import { formatDate } from '@/lib/format';
import { dayCount, overlaps } from '@/lib/leave';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';
import { buttonClassNames } from '@/utils/buttonClassNames';

function rangeLabel(request: ILeaveRequest) {
	return request.from === request.to
		? formatDate(request.from)
		: `${formatDate(request.from)} to ${formatDate(request.to)}`;
}

/**
 * What the person has to act on or know about: a button in the page header with a count, which opens the list in a
 * drawer on the right. It shows nothing when nothing needs them. The list holds approvals for whoever may decide,
 * unfinished onboarding for HR, and an answer that went against their own request.
 */
export function NeedsAttentionComponent() {
	const currentUser = useCurrentUser();
	const [isOpen, setIsOpen] = useState(false);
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

	const total =
		toDecide.length + rejectedMine.length + unfinishedStarters.length;
	if (total === 0) return null;

	/** Everything that needs the person, as rows in the order that matters: decisions first. */
	const rows = [
		...toDecide.map((request) => {
			const clashes = clashWith(request);
			const days = dayCount(request.from, request.to);
			return (
				<li
					key={request.id}
					className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
				>
					<AvatarComponent name={request.employee} />
					<span className="min-w-0 flex-1">
						<span className="block font-medium">{request.employee}</span>
						<span className="block text-sm text-mute">
							{request.type} leave · {rangeLabel(request)} · {days}{' '}
							{days === 1 ? 'day' : 'days'}
						</span>
						{clashes.length > 0 && (
							<span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink">
								<span
									aria-hidden="true"
									className="size-1.5 rounded-full bg-dot-warn"
								/>
								Also off then: {clashes.join(', ')}
							</span>
						)}
					</span>
					<span className="flex gap-2">
						<ButtonComponent
							size="compact"
							aria-label={`Reject ${request.employee}'s leave`}
							onClick={() => decide(request.id, 'Rejected')}
						>
							Reject
						</ButtonComponent>
						<ButtonComponent
							variant="primary"
							size="compact"
							aria-label={`Approve ${request.employee}'s leave`}
							onClick={() => decide(request.id, 'Approved')}
						>
							Approve
						</ButtonComponent>
					</span>
				</li>
			);
		}),
		...unfinishedStarters.map((starter) => {
			const done = starter.steps.filter((step) => step.isDone).length;
			return (
				<li
					key={starter.name}
					className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
				>
					<AvatarComponent name={starter.name} />
					<span className="min-w-0 flex-1">
						<span className="block font-medium">{starter.name}</span>
						<span className="block text-sm text-mute">
							Starts {formatDate(starter.startDate)} · {done} of{' '}
							{starter.steps.length} onboarding steps done
						</span>
					</span>
					<a
						href="#new-starters"
						className={buttonClassNames('outline', undefined, 'compact')}
					>
						See checklist
					</a>
				</li>
			);
		}),
		...rejectedMine.map((request) => (
			<li
				key={request.id}
				className="flex items-center gap-x-4 gap-y-2 py-3 text-sm"
			>
				<span
					aria-hidden="true"
					className="grid size-10 shrink-0 place-items-center"
				>
					<span className="size-2.5 rounded-full bg-dot-danger" />
				</span>
				<span>
					Your {request.type.toLowerCase()} leave for {rangeLabel(request)} was
					not approved.
				</span>
			</li>
		)),
	];

	return (
		<>
			<span className="relative">
				<IconButtonComponent
					label={`Needs your attention, ${total} ${total === 1 ? 'item' : 'items'}`}
					size="small"
					icon={AlertIcon}
					onClick={() => setIsOpen(true)}
				/>
				<span
					aria-hidden="true"
					className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-secondary px-1 text-[11px] leading-5 font-medium text-on-accent"
				>
					{total}
				</span>
			</span>
			<DialogLayoutComponent
				variant="drawer-end"
				title="Needs your attention"
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			>
				<ul className="divide-y divide-rule">{rows}</ul>
			</DialogLayoutComponent>
		</>
	);
}
