import { type IResume } from '@/data/eoh';
import { database } from '@/database/db';

const EOH_STORE = 'eoh';
const DATA_KEY = 'data';

export interface IStoredEohData {
	resumes: IResume[];
}

/** Everyone's resumes, kept in this browser until the server holds them. */
export async function saveEohData(data: IStoredEohData): Promise<void> {
	await database.put({ storeName: EOH_STORE, key: DATA_KEY, data });
}

export async function getEohData(): Promise<IStoredEohData | null> {
	return database.get<IStoredEohData>({
		storeName: EOH_STORE,
		key: DATA_KEY,
	});
}
