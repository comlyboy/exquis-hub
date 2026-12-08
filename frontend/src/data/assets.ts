export type AssetStatus = 'Assigned' | 'In stock' | 'In repair';

export interface IAsset {
	tag: string;
	name: string;
	serialNumber: string;
	type: string;
	holder: string | null;
	status: AssetStatus;
}

export const assetTypes = ['Laptop', 'Monitor', 'Phone', 'Furniture'];

export const dummyAssets: IAsset[] = [
	{
		tag: 'EXQ-LT-047',
		name: 'MacBook Pro 16',
		serialNumber: 'SN-0047',
		type: 'Laptop',
		holder: 'Ada Okafor',
		status: 'Assigned',
	},
	{
		tag: 'EXQ-LT-042',
		name: 'MacBook Pro 14',
		serialNumber: 'SN-0042',
		type: 'Laptop',
		holder: 'Chidi Nwosu',
		status: 'Assigned',
	},
	{
		tag: 'EXQ-LT-051',
		name: 'MacBook Air 13',
		serialNumber: 'SN-0051',
		type: 'Laptop',
		holder: 'Ngozi Ali',
		status: 'Assigned',
	},
	{
		tag: 'EXQ-MN-017',
		name: '27 inch monitor',
		serialNumber: 'SN-0017',
		type: 'Monitor',
		holder: null,
		status: 'In stock',
	},
	{
		tag: 'EXQ-MN-021',
		name: '27 inch monitor',
		serialNumber: 'SN-0021',
		type: 'Monitor',
		holder: 'Femi Ade',
		status: 'Assigned',
	},
	{
		tag: 'EXQ-PH-004',
		name: 'Test phone',
		serialNumber: 'SN-0004',
		type: 'Phone',
		holder: null,
		status: 'In repair',
	},
	{
		tag: 'EXQ-LT-039',
		name: 'ThinkPad T14',
		serialNumber: 'SN-0039',
		type: 'Laptop',
		holder: null,
		status: 'In stock',
	},
];
