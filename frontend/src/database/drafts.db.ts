import { database } from '@/database/db';

/** Half-written forms, so closing the page does not lose them. One per person. */
const DRAFTS_STORE = 'drafts';

export async function saveCheckInDraft<TDraft>(
	email: string,
	draft: TDraft,
): Promise<void> {
	await database.put({
		storeName: DRAFTS_STORE,
		key: `check-in:${email}`,
		data: draft,
	});
}

export async function getCheckInDraft<TDraft>(
	email: string,
): Promise<TDraft | null> {
	return database.get<TDraft>({
		storeName: DRAFTS_STORE,
		key: `check-in:${email}`,
	});
}

export async function clearCheckInDraft(email: string): Promise<void> {
	await database.remove({ storeName: DRAFTS_STORE, key: `check-in:${email}` });
}
