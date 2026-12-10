import { type StatusTone } from '@/components/ui/StatusDotComponent';
import {
	type BillingCycle,
	type ISubscription,
	type ISubscriptionCharge,
} from '@/data/subscriptions';

/** Renewals this close are flagged to their owner. */
export const renewalWarningDays = 60;

/** Money in its own currency, such as $200.00 or ₦185,000.00. */
export function formatMoney(amount: number, currency: string) {
	return new Intl.NumberFormat(undefined, {
		style: 'currency',
		currency,
	}).format(amount);
}

const cycleSuffix: Record<BillingCycle, string> = {
	Monthly: 'a month',
	Yearly: 'a year',
	'Usage based': '',
};

/** What it costs, such as "$200.00 a month", or the latest bill for usage based plans. */
export function priceLabel(subscription: ISubscription) {
	if (subscription.billingCycle === 'Usage based') {
		const latest = subscription.charges[0];
		return latest
			? `${formatMoney(latest.amount, subscription.currency)} last bill`
			: 'Billed on usage';
	}
	return `${formatMoney(subscription.amount ?? 0, subscription.currency)} ${cycleSuffix[subscription.billingCycle]}`;
}

/** Whole days from `today` (a stored date) to `isoDate`. Negative once past. */
export function daysUntil(isoDate: string, today = new Date()) {
	const start = new Date(
		today.getFullYear(),
		today.getMonth(),
		today.getDate(),
	);
	const end = new Date(`${isoDate}T00:00:00`);
	return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

export function seatsFree(subscription: ISubscription) {
	return subscription.seatsBought - subscription.seatEmails.length;
}

export interface IRenewalState {
	label: string;
	tone: StatusTone;
}

export function renewalState(subscription: ISubscription): IRenewalState {
	if (subscription.status === 'Cancelled')
		return { label: 'Cancelled', tone: 'danger' };
	const days = daysUntil(subscription.renewalDate);
	if (days < 0) return { label: 'Renewal overdue', tone: 'danger' };
	if (days <= renewalWarningDays)
		return {
			label: days === 0 ? 'Renews today' : `Renews in ${days} days`,
			tone: 'warn',
		};
	return { label: 'Active', tone: 'success' };
}

/** A month such as 2026-11 shown as "Nov 2026". */
export function formatMonth(month: string) {
	return new Date(`${month}-01T00:00:00`).toLocaleDateString(undefined, {
		month: 'short',
		year: 'numeric',
	});
}

export function nextChargeId(subscriptions: ISubscription[]) {
	const count = subscriptions.reduce(
		(total, subscription) => total + subscription.charges.length,
		0,
	);
	return `CHG-${String(count + 1).padStart(3, '0')}`;
}

export function sortedCharges(charges: ISubscriptionCharge[]) {
	return [...charges].sort((a, b) => b.month.localeCompare(a.month));
}
