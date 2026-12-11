import { useState } from 'react';

import { AssetFormComponent } from '@/components/assets/AssetFormComponent';
import { AssetsHeaderComponent } from '@/components/assets/AssetsHeaderComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { type AssetStatus } from '@/data/assets';
import { DefinedUserPermissions } from '@/data/permissions';
import { matchesSearch } from '@/lib/search';
import { useAssetsStore } from '@/store/assets.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';

type AssetTab = 'All' | AssetStatus;

const tabs: AssetTab[] = ['All', 'Assigned', 'In stock', 'In repair'];
const tones: Record<AssetStatus, StatusTone> = {
	Assigned: 'info',
	'In stock': 'success',
	'In repair': 'warn',
};

export function AssetsPageComponent() {
	const { assets: allAssets, returnAsset } = useAssetsStore();
	const currentUser = useCurrentUser();
	const canViewAll = useCanView([DefinedUserPermissions.asset.viewAll]);
	const canAdd = useCanView([DefinedUserPermissions.asset.add]);
	const canReturn = useCanView([DefinedUserPermissions.asset.return]);
	const assets = canViewAll
		? allAssets
		: allAssets.filter((asset) => asset.holder === currentUser.name);
	const [tab, setTab] = useState<AssetTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const countOf = (value: AssetTab) =>
		assets.filter((asset) => value === 'All' || asset.status === value).length;
	const visible = assets.filter(
		(asset) =>
			(tab === 'All' || asset.status === tab) &&
			matchesSearch(searchTerm, asset.name, asset.tag, asset.holder ?? ''),
	);

	return (
		<>
			<AssetsHeaderComponent
				title="Assets"
				actionLabel={canAdd ? 'Add asset' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search assets"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</AssetsHeaderComponent>
			<FilterTabsComponent
				size="compact"
				label="Asset status"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({ value, count: countOf(value) }))}
			/>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{visible.map((asset) => (
					<CardLayoutComponent
						key={asset.tag}
						className="gap-3 rounded-[28px] p-5"
					>
						<div className="flex items-center justify-between gap-3 text-sm">
							<span>{asset.tag}</span>
							<StatusDotComponent
								label={asset.status}
								tone={tones[asset.status]}
							/>
						</div>
						<h2 className="text-[22px] leading-tight font-light">
							{asset.name}
						</h2>
						<div className="mt-auto flex items-end justify-between gap-3">
							<span>
								<span className="text-[13px] text-mute">Held by</span>
								<br />
								<span className="text-lg">{asset.holder ?? 'Nobody'}</span>
							</span>
							{canReturn && asset.status === 'Assigned' && (
								<ButtonComponent
									className="px-4 py-2 text-sm"
									onClick={() => returnAsset(asset.tag)}
								>
									Return
								</ButtonComponent>
							)}
						</div>
					</CardLayoutComponent>
				))}
				{visible.length === 0 && <p className="text-mute">No assets match.</p>}
			</div>
			<DialogLayoutComponent
				title="Add an asset"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<AssetFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
