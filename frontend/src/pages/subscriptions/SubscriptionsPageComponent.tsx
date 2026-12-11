import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { AssetsHeaderComponent } from '@/components/assets/AssetsHeaderComponent';
import { SubscriptionFormComponent } from '@/components/subscriptions/SubscriptionFormComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { StatusDotComponent } from '@/components/ui/StatusDotComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { subscriptionCategories } from '@/data/subscriptions';
import { formatDate } from '@/lib/format';
import { matchesSearch } from '@/lib/search';
import { priceLabel, renewalState } from '@/lib/subscriptions';
import { useCanView } from '@/store/auth.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';

type CategoryTab = 'All' | string;

const tabs: CategoryTab[] = ['All', ...subscriptionCategories];

export function SubscriptionsPageComponent() {
	const navigate = useNavigate();
	const subscriptions = useSubscriptionsStore((state) => state.subscriptions);
	const canAdd = useCanView([DefinedUserPermissions.subscription.add]);
	const [tab, setTab] = useState<CategoryTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const countOf = (value: CategoryTab) =>
		subscriptions.filter(
			(subscription) => value === 'All' || subscription.category === value,
		).length;
	const visible = subscriptions.filter(
		(subscription) =>
			(tab === 'All' || subscription.category === tab) &&
			matchesSearch(
				searchTerm,
				subscription.vendor,
				subscription.name,
				subscription.id,
			),
	);

	return (
		<>
			<AssetsHeaderComponent
				title="Assets"
				actionLabel={canAdd ? 'Add subscription' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search subscriptions"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</AssetsHeaderComponent>
			<FilterTabsComponent
				size="compact"
				label="Subscription category"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({ value, count: countOf(value) }))}
			/>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{visible.map((subscription) => {
					const state = renewalState(subscription);
					return (
						<CardLayoutComponent
							key={subscription.id}
							className="gap-3 rounded-[28px] p-5"
						>
							<div className="flex items-center justify-between gap-3 text-sm">
								<span>{subscription.category}</span>
								<StatusDotComponent label={state.label} tone={state.tone} />
							</div>
							<h2 className="text-[22px] leading-tight font-light">
								<Link
									to={`/assets/subscriptions/${subscription.id}`}
									className="hover:underline"
								>
									{subscription.vendor}
								</Link>
							</h2>
							<p className="-mt-1 text-sm text-mute">{subscription.name}</p>
							<div className="mt-auto flex items-end justify-between gap-3">
								<span>
									<span className="text-[13px] text-mute">Cost</span>
									<br />
									<span className="text-lg">{priceLabel(subscription)}</span>
								</span>
								<span className="text-right text-[13px] text-mute">
									Seats {subscription.seatEmails.length}/
									{subscription.seatsBought}
									<br />
									Renews {formatDate(subscription.renewalDate)}
								</span>
							</div>
						</CardLayoutComponent>
					);
				})}
				{visible.length === 0 && (
					<p className="text-mute">No subscriptions match.</p>
				)}
			</div>
			<DialogLayoutComponent
				title="Add a subscription"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<SubscriptionFormComponent
					onDone={(id) => {
						setIsFormOpen(false);
						void navigate(`/assets/subscriptions/${id}`);
					}}
				/>
			</DialogLayoutComponent>
		</>
	);
}
