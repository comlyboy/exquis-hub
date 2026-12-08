import { useState } from 'react';

import { AssetFormComponent } from '@/components/assets/AssetFormComponent';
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
import { type AssetStatus } from '@/data/assets';
import { matchesSearch } from '@/lib/search';
import { useAssetsStore } from '@/store/assets.store';

type AssetTab = 'All assets' | AssetStatus;

const tabs: AssetTab[] = ['All assets', 'Assigned', 'In stock', 'In repair'];
const tones: Record<AssetStatus, StatusTone> = {
	Assigned: 'info',
	'In stock': 'success',
	'In repair': 'warn',
};

export function AssetsPageComponent() {
	const { assets, returnAsset } = useAssetsStore();
	const [tab, setTab] = useState<AssetTab>('All assets');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent
				title="Assets"
				actionLabel="Add asset"
				onAction={() => setIsFormOpen(true)}
			/>
			<SearchBarComponent
				scope="Assets"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<FilterTabsComponent
				label="Asset status"
				value={tab}
				onChange={setTab}
				tabs={tabs.map((value) => ({
					value,
					count: assets.filter(
						(asset) => value === 'All assets' || asset.status === value,
					).length,
				}))}
			/>
			<DataTableComponent
				caption="Assets"
				rows={assets.filter(
					(asset) =>
						(tab === 'All assets' || asset.status === tab) &&
						matchesSearch(
							searchTerm,
							asset.name,
							asset.tag,
							asset.holder ?? '',
						),
				)}
				rowKey={(asset) => asset.tag}
				emptyMessage="No assets match."
				columns={[
					{
						header: 'Tag',
						cell: (asset) => <span className="text-mute">{asset.tag}</span>,
					},
					{
						header: 'Item',
						cell: (asset) => <b className="font-semibold">{asset.name}</b>,
					},
					{ header: 'Type', cell: (asset) => asset.type },
					{ header: 'Held by', cell: (asset) => asset.holder ?? 'Nobody' },
					{
						header: 'Status',
						cell: (asset) => (
							<StatusTagComponent
								label={asset.status}
								tone={tones[asset.status]}
							/>
						),
					},
					{
						header: 'Actions',
						cell: (asset) =>
							asset.status === 'Assigned' && (
								<ButtonComponent onClick={() => returnAsset(asset.tag)}>
									Return
								</ButtonComponent>
							),
					},
				]}
			/>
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
