import { useState } from 'react';
import { useParams } from 'react-router';

import { AssetsHeaderComponent } from '@/components/assets/AssetsHeaderComponent';
import { ChargeFormComponent } from '@/components/subscriptions/ChargeFormComponent';
import { SeatFormComponent } from '@/components/subscriptions/SeatFormComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import {
	formatMoney,
	formatMonth,
	priceLabel,
	renewalState,
	seatsFree,
} from '@/lib/subscriptions';
import { useCanView } from '@/store/auth.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';
import { useUsersStore } from '@/store/users.store';

export function SubscriptionDetailPageComponent() {
	const { subscriptionId } = useParams();
	const subscription = useSubscriptionsStore((state) =>
		state.subscriptions.find((item) => item.id === subscriptionId),
	);
	const { releaseSeat, setCancelled, setAutoRenew } = useSubscriptionsStore();
	const users = useUsersStore((state) => state.users);
	const canEdit = useCanView([DefinedUserPermissions.subscription.edit]);
	const canAssign = useCanView([
		DefinedUserPermissions.subscription.assignSeat,
	]);
	const [isChargeOpen, setIsChargeOpen] = useState(false);
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;

	if (!subscription) {
		return (
			<>
				<AssetsHeaderComponent title="Subscription not found" />
				<CardLayoutComponent>
					<p className="text-mute">This subscription does not exist.</p>
					<ButtonLinkComponent to="/assets/subscriptions">
						Back to subscriptions
					</ButtonLinkComponent>
				</CardLayoutComponent>
			</>
		);
	}

	const state = renewalState(subscription);
	const isUsageBased = subscription.billingCycle === 'Usage based';
	const isCancelled = subscription.status === 'Cancelled';

	return (
		<>
			<AssetsHeaderComponent
				title={`${subscription.vendor}, ${subscription.name}`}
			>
				<ButtonLinkComponent to="/assets/subscriptions">
					Back
				</ButtonLinkComponent>
			</AssetsHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">
							Seats, {subscription.seatEmails.length} of{' '}
							{subscription.seatsBought} used
						</h2>
						<ul className="flex flex-col gap-2.5">
							{subscription.seatEmails.map((email) => (
								<li
									key={email}
									className="flex items-center justify-between gap-3 rounded-[34px] border border-rule px-6 py-3"
								>
									{nameOf(email)}
									{canAssign && (
										<ButtonComponent
											onClick={() => releaseSeat(subscription.id, email)}
										>
											Release
										</ButtonComponent>
									)}
								</li>
							))}
							{subscription.seatEmails.length === 0 && (
								<li className="text-mute">No one holds a seat.</li>
							)}
						</ul>
						{canAssign && seatsFree(subscription) > 0 && !isCancelled && (
							<SeatFormComponent subscription={subscription} />
						)}
						{canAssign && seatsFree(subscription) <= 0 && !isCancelled && (
							<p className="text-sm text-mute">
								Every seat is taken. Release one first, or buy more seats.
							</p>
						)}
					</CardLayoutComponent>
					{isUsageBased && (
						<CardLayoutComponent>
							<div className="flex items-center justify-between gap-3">
								<h2 className="text-2xl font-light">Monthly charges</h2>
								{canEdit && (
									<ButtonComponent onClick={() => setIsChargeOpen(true)}>
										Log a charge
									</ButtonComponent>
								)}
							</div>
							<ul className="flex flex-col gap-2.5">
								{subscription.charges.map((charge) => (
									<li
										key={charge.id}
										className="flex items-center justify-between gap-3 rounded-[34px] border border-rule px-6 py-3"
									>
										<span className="flex flex-col">
											<span>{formatMonth(charge.month)}</span>
											<span className="text-[13px] text-mute">
												{charge.invoiceReference || 'No invoice reference'}
											</span>
										</span>
										<span className="text-lg">
											{formatMoney(charge.amount, subscription.currency)}
										</span>
									</li>
								))}
								{subscription.charges.length === 0 && (
									<li className="text-mute">No charges logged yet.</li>
								)}
							</ul>
						</CardLayoutComponent>
					)}
				</div>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Details</h2>
					<dl className="flex flex-col gap-3">
						<div>
							<dt className="text-sm text-mute">Status</dt>
							<dd>
								<StatusDotComponent label={state.label} tone={state.tone} />
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Cost</dt>
							<dd>{priceLabel(subscription)}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Billing</dt>
							<dd>
								{subscription.billingCycle}, in {subscription.currency}
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Next renewal</dt>
							<dd>
								{formatDate(subscription.renewalDate)},{' '}
								{subscription.autoRenew ? 'renews automatically' : 'manual'}
							</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Owner</dt>
							<dd>{nameOf(subscription.ownerEmail)}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Category</dt>
							<dd>{subscription.category}</dd>
						</div>
						<div>
							<dt className="text-sm text-mute">Payment method</dt>
							<dd>{subscription.paymentMethod || 'Not recorded'}</dd>
						</div>
						{subscription.adminUrl && (
							<div>
								<dt className="text-sm text-mute">Vendor admin</dt>
								<dd>
									<a
										href={subscription.adminUrl}
										target="_blank"
										rel="noreferrer noopener"
										className="text-link hover:underline"
									>
										Open the admin page
									</a>
								</dd>
							</div>
						)}
					</dl>
					{canEdit && (
						<div className="flex flex-wrap gap-3">
							{!isCancelled && (
								<ButtonComponent
									onClick={() =>
										setAutoRenew(subscription.id, !subscription.autoRenew)
									}
								>
									{subscription.autoRenew
										? 'Turn off auto renew'
										: 'Turn on auto renew'}
								</ButtonComponent>
							)}
							<ButtonComponent
								onClick={() => setCancelled(subscription.id, !isCancelled)}
							>
								{isCancelled ? 'Reactivate' : 'Mark as cancelled'}
							</ButtonComponent>
						</div>
					)}
				</CardLayoutComponent>
			</div>
			<DialogLayoutComponent
				title="Log a charge"
				isOpen={isChargeOpen}
				onClose={() => setIsChargeOpen(false)}
			>
				<ChargeFormComponent
					subscriptionId={subscription.id}
					onDone={() => setIsChargeOpen(false)}
				/>
			</DialogLayoutComponent>
		</>
	);
}
