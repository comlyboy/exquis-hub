import { useState } from 'react';

import { ClaimFormComponent } from '@/components/expenses/ClaimFormComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import {
	CheckIcon,
	CloseIcon,
	ExportIcon,
	FileIcon,
} from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { RecordRowComponent } from '@/components/ui/RecordRowComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { StatComponent } from '@/components/ui/StatComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { type ClaimStatus } from '@/data/expenses';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import { notifyNotConnected } from '@/lib/not-connected';
import { matchesSearch } from '@/lib/search';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useExpensesStore } from '@/store/expenses.store';

type ClaimTab = 'All' | ClaimStatus;

const tabs: ClaimTab[] = ['All', 'Pending', 'Approved', 'Paid', 'Rejected'];
const tones: Record<ClaimStatus, StatusTone> = {
	Pending: 'warn',
	Approved: 'info',
	Paid: 'success',
	Rejected: 'danger',
};

export function ExpensesPageComponent() {
	const { claims: allClaims, setStatus } = useExpensesStore();
	const currentUser = useCurrentUser();
	const canViewAll = useCanView([DefinedUserPermissions.expense.viewAll]);
	const canAdd = useCanView([DefinedUserPermissions.expense.add]);
	const canApprove = useCanView([DefinedUserPermissions.expense.approve]);
	const canPay = useCanView([DefinedUserPermissions.expense.pay]);
	const canExport = useCanView([DefinedUserPermissions.expense.export]);
	const claims = canViewAll
		? allClaims
		: allClaims.filter((claim) => claim.submittedBy === currentUser.name);
	const [tab, setTab] = useState<ClaimTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [openId, setOpenId] = useState<string | null>(null);
	const [isFormOpen, setIsFormOpen] = useState(false);

	const visible = claims.filter(
		(claim) =>
			(tab === 'All' || claim.status === tab) &&
			matchesSearch(searchTerm, claim.purpose, claim.submittedBy, claim.id),
	);
	const open = visible.find((claim) => claim.id === openId) ?? visible[0];

	return (
		<>
			<PageHeaderComponent
				title="Expenses"
				actionLabel={canAdd ? 'New claim' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search claims"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
				{canExport && (
					<IconButtonComponent
						label="Export for accounts"
						size="small"
						icon={ExportIcon}
						onClick={() => notifyNotConnected('Export')}
					/>
				)}
			</PageHeaderComponent>
			<FilterTabsComponent
				size="compact"
				label="Claim status"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({
					value,
					count: claims.filter(
						(claim) => value === 'All' || claim.status === value,
					).length,
				}))}
			/>
			<div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
				<ul className="flex flex-col gap-2">
					{visible.map((claim) => (
						<RecordRowComponent
							key={claim.id}
							reference={claim.id}
							title={claim.purpose}
							detail={`${claim.submittedBy} · ${claim.amount.toLocaleString()}`}
							isSelected={claim.id === open?.id}
							onSelect={() => setOpenId(claim.id)}
							status={
								<StatusDotComponent
									label={claim.status}
									tone={tones[claim.status]}
								/>
							}
						/>
					))}
					{visible.length === 0 && (
						<li className="text-mute">No claims match.</li>
					)}
				</ul>
				{open && (
					<CardLayoutComponent
						variant="accent"
						className="gap-3 rounded-[28px] p-5"
					>
						<div className="flex justify-between gap-3">
							<div>
								<span>{open.id}</span>
								<h2 className="text-[24px] leading-[1.15] font-normal">
									{open.purpose}
								</h2>
							</div>
							<IconButtonComponent
								variant="onAccent"
								label="View receipt"
								icon={FileIcon}
								onClick={() => notifyNotConnected('Receipts')}
							/>
						</div>
						<div className="flex flex-wrap gap-2.5">
							<ChipComponent title={open.submittedBy} detail="Submitted by" />
							<ChipComponent title={open.category} detail="Category" />
							<ChipComponent title={formatDate(open.date)} detail="Date" />
						</div>
						<div className="flex flex-wrap items-end justify-between gap-3">
							<StatComponent
								label="Amount"
								value={open.amount.toLocaleString()}
							/>
							{open.status === 'Pending' &&
								open.submittedBy === currentUser.name && (
									<span>Waiting for an approver</span>
								)}
							{canApprove &&
								open.status === 'Pending' &&
								open.submittedBy !== currentUser.name && (
									<span className="flex gap-2.5">
										<IconButtonComponent
											variant="onAccent"
											label="Reject claim"
											icon={CloseIcon}
											onClick={() => setStatus(open.id, 'Rejected')}
										/>
										<IconButtonComponent
											variant="solid"
											label="Approve claim"
											icon={CheckIcon}
											onClick={() => setStatus(open.id, 'Approved')}
										/>
									</span>
								)}
							{canPay && open.status === 'Approved' && (
								<IconButtonComponent
									variant="solid"
									label="Mark claim paid"
									icon={CheckIcon}
									onClick={() => setStatus(open.id, 'Paid')}
								/>
							)}
						</div>
					</CardLayoutComponent>
				)}
			</div>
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
