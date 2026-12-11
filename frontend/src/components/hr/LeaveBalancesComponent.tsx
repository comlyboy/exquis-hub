import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { leaveAllowances } from '@/data/hr';
import { formatDate } from '@/lib/format';
import { balancesFor, nextLeave, todayIso } from '@/lib/leave';
import { useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';

/** The signed-in person's own leave: days left of each allowance, and their next time off. */
export function LeaveBalancesComponent() {
	const currentUser = useCurrentUser();
	const requests = useLeaveStore((state) => state.requests);
	const today = todayIso();
	const balances = balancesFor(
		requests,
		currentUser.name,
		leaveAllowances,
		Number(today.slice(0, 4)),
	);
	const upcoming = nextLeave(requests, currentUser.name, today);

	return (
		<CardLayoutComponent dataTour="leave-balance" className="gap-3 p-5">
			<h2 className="text-xl font-light">Your leave</h2>
			<ul className="flex flex-col gap-3">
				{balances.map((balance) => {
					const left = balance.allowance - balance.used;
					return (
						<li key={balance.type}>
							<div className="flex items-baseline justify-between gap-3 text-sm">
								<span>{balance.type}</span>
								<span>
									<b className="font-medium">{left}</b>
									<span className="text-mute">
										{' '}
										of {balance.allowance} left
									</span>
								</span>
							</div>
							<div
								role="img"
								aria-label={`${balance.used} of ${balance.allowance} ${balance.type} days used`}
								className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-rule"
							>
								<div
									className="h-full bg-accent"
									style={{
										width: `${Math.min(100, (balance.used / balance.allowance) * 100)}%`,
									}}
								/>
								<div
									className="h-full bg-accent opacity-40"
									style={{
										width: `${Math.min(100 - (balance.used / balance.allowance) * 100, (balance.pending / balance.allowance) * 100)}%`,
									}}
								/>
							</div>
							{balance.pending > 0 && (
								<p className="mt-1 text-xs text-mute">
									{balance.pending} more waiting for approval
								</p>
							)}
						</li>
					);
				})}
			</ul>
			<p className="text-sm text-mute">
				{upcoming
					? `Next time off: ${formatDate(upcoming.from)}${upcoming.to !== upcoming.from ? ` to ${formatDate(upcoming.to)}` : ''}`
					: 'No time off booked.'}
			</p>
		</CardLayoutComponent>
	);
}
