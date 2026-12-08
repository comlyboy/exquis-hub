import { create } from 'zustand';

import { dummyAssets, type IAsset } from '@/data/assets';

const tagPrefixes: Record<string, string> = {
	Laptop: 'LT',
	Monitor: 'MN',
	Phone: 'PH',
	Furniture: 'FN',
};

interface IAssetsStore {
	assets: IAsset[];
	addAsset: (
		asset: Pick<IAsset, 'name' | 'serialNumber' | 'type' | 'holder'>,
	) => void;
	returnAsset: (tag: string) => void;
}

export const useAssetsStore = create<IAssetsStore>((set) => ({
	assets: dummyAssets,
	addAsset: (asset) =>
		set(({ assets }) => ({
			assets: [
				{
					...asset,
					tag: `EXQ-${tagPrefixes[asset.type] ?? 'OT'}-${String(52 + assets.length).padStart(3, '0')}`,
					status: asset.holder ? 'Assigned' : 'In stock',
				},
				...assets,
			],
		})),
	returnAsset: (tag) =>
		set(({ assets }) => ({
			assets: assets.map((asset) =>
				asset.tag === tag
					? { ...asset, holder: null, status: 'In stock' }
					: asset,
			),
		})),
}));
