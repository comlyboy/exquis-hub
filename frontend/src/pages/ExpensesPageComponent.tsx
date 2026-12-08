import { useState } from 'react';

import { ClaimFormComponent } from '@/components/expenses/ClaimFormComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusTagComponent,
	type StatusTone,
} from '@/components/ui/StatusTagComponent';
import { currentUser } from '@/data/current-user';
import { type ClaimStatus } from '@/data/expenses';
import { formatDate } from '@/lib/format';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useExpensesStore } from '@/store/expenses.store';

type ClaimTab = 'All claims' | ClaimStatus;

const tabs: ClaimTab[] = [
	'All claims',
	'Pending',
	'Approved',
	'Paid',
	'Rejected',
];
const tones: Record<ClaimStatus, StatusTone> = {
	Pending: 'warn',
	Approved: 'info',
	Paid: 'success',
	Rejected: 'danger',
};

export function ExpensesPageComponent() {
	const { claims, setStatus } = useExpensesStore();
	const [tab, setTab] = useState<ClaimTab>('All claims');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent
				title="Expenses"
				actionLabel="New claim"
				onAction={() => setIsFormOpen(true)}
				links={
					<ButtonComponent
						variant="link"
						onClick={() => notifyNotConnected('Export')}
					>
						Export for accounts
					</ButtonComponent>
				}
			/>
			<SearchBarComponent
				scope="Claims"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<FilterTabsComponent
				label="Claim status"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({
					value,
					count: claims.filter(
						(claim) => value === 'All claims' || claim.status === value,
					).length,
				}))}
			/>
			<DataTableComponent
				caption="Expense claims"
				rows={claims.filter(
					(claim) =>
						(tab === 'All claims' || claim.status === tab) &&
						matchesSearch(
							searchTerm,
							claim.purpose,
							claim.submittedBy,
							claim.id,
						),
				)}
				rowKey={(claim) => claim.id}
				emptyMessage="No claims match."
				columns={[
					{
						header: 'Claim',
						cell: (claim) => <span className="text-mute">{claim.id}</span>,
					},
					{
						header: 'For',
						cell: (claim) => <b className="font-semibold">{claim.purpose}</b>,
					},
					{ header: 'Submitted by', cell: (claim) => claim.submittedBy },
					{ header: 'Date', cell: (claim) => formatDate(claim.date) },
					// No currency symbol until the company's currency is decided.
					{ header: 'Amount', cell: (claim) => claim.amount.toLocaleString() },
					{
						header: 'Status',
						cell: (claim) => (
							<StatusTagComponent
								label={claim.status}
								tone={tones[claim.status]}
							/>
						),
					},
					{
						header: 'Actions',
						cell: (claim) => (
							<span className="flex gap-2">
								{claim.status === 'Pending' &&
									claim.submittedBy === currentUser.fullName && (
										<span className="text-mute">Waiting for an approver</span>
									)}
								{claim.status === 'Pending' &&
									claim.submittedBy !== currentUser.fullName && (
										<>
											<ButtonComponent
												onClick={() => setStatus(claim.id, 'Approved')}
											>
												Approve
											</ButtonComponent>
											<ButtonComponent
												onClick={() => setStatus(claim.id, 'Rejected')}
											>
												Reject
											</ButtonComponent>
										</>
									)}
								{claim.status === 'Approved' && (
									<ButtonComponent onClick={() => setStatus(claim.id, 'Paid')}>
										Mark paid
									</ButtonComponent>
								)}
							</span>
						),
					},
				]}
			/>
			<DialogLayoutComponent
				title="New expense claim"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<ClaimFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
