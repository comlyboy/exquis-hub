import { create } from 'zustand';

import {
	dummySubscriptions,
	type ISubscription,
	type ISubscriptionCharge,
} from '@/data/subscriptions';
import { nextChargeId, sortedCharges } from '@/lib/subscriptions';

type NewSubscription = Omit<
	ISubscription,
	'id' | 'seatEmails' | 'status' | 'charges' | 'autoRenew'
>;

interface ISubscriptionsStore {
	subscriptions: ISubscription[];
	addSubscription: (subscription: NewSubscription) => string;
	assignSeat: (id: string, email: string) => void;
	releaseSeat: (id: string, email: string) => void;
	addCharge: (id: string, charge: Omit<ISubscriptionCharge, 'id'>) => void;
	setCancelled: (id: string, isCancelled: boolean) => void;
	setAutoRenew: (id: string, autoRenew: boolean) => void;
}

const change = (
	subscriptions: ISubscription[],
	id: string,
	update: (subscription: ISubscription) => ISubscription,
) =>
	subscriptions.map((subscription) =>
		subscription.id === id ? update(subscription) : subscription,
	);

export const useSubscriptionsStore = create<ISubscriptionsStore>(
	(set, get) => ({
		subscriptions: dummySubscriptions,
		addSubscription: (subscription) => {
			const id = `SUB-${String(get().subscriptions.length + 1).padStart(3, '0')}`;
			set(({ subscriptions }) => ({
				subscriptions: [
					{
						...subscription,
						id,
						seatEmails: [],
						autoRenew: true,
						status: 'Active',
						charges: [],
					},
					...subscriptions,
				],
			}));
			return id;
		},
		assignSeat: (id, email) =>
			set(({ subscriptions }) => ({
				subscriptions: change(subscriptions, id, (subscription) =>
					subscription.seatEmails.includes(email) ||
					subscription.seatEmails.length >= subscription.seatsBought
						? subscription
						: {
								...subscription,
								seatEmails: [...subscription.seatEmails, email],
							},
				),
			})),
		releaseSeat: (id, email) =>
			set(({ subscriptions }) => ({
				subscriptions: change(subscriptions, id, (subscription) => ({
					...subscription,
					seatEmails: subscription.seatEmails.filter((item) => item !== email),
				})),
			})),
		addCharge: (id, charge) =>
			set(({ subscriptions }) => ({
				subscriptions: change(subscriptions, id, (subscription) => ({
					...subscription,
					charges: sortedCharges([
						{ ...charge, id: nextChargeId(subscriptions) },
						...subscription.charges,
					]),
				})),
			})),
		setCancelled: (id, isCancelled) =>
			set(({ subscriptions }) => ({
				subscriptions: change(subscriptions, id, (subscription) => ({
					...subscription,
					status: isCancelled ? 'Cancelled' : 'Active',
				})),
			})),
		setAutoRenew: (id, autoRenew) =>
			set(({ subscriptions }) => ({
				subscriptions: change(subscriptions, id, (subscription) => ({
					...subscription,
					autoRenew,
				})),
			})),
	}),
);
