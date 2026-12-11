import { create } from 'zustand';

import { dummyResumes, type IResume } from '@/data/eoh';
import { getEohData, saveEohData } from '@/database/eoh.db';

interface IEohStore {
	resumes: IResume[];
	/** Adds a resume, or replaces the one the person already has. */
	saveResume: (
		resume: Omit<IResume, 'updatedAt' | 'updatedByEmail'>,
		changedByEmail: string,
	) => void;
	removeResume: (email: string) => void;
}

export const useEohStore = create<IEohStore>((set, get) => {
	/** Not being able to keep the data must not stop the change showing now. */
	const keep = () =>
		saveEohData({ resumes: get().resumes }).catch((error) =>
			console.warn('Resumes not saved', error),
		);

	return {
		resumes: dummyResumes,
		saveResume: (details, changedByEmail) => {
			const { email } = details;
			const resume: IResume = {
				...details,
				updatedAt: new Date().toISOString(),
				updatedByEmail: changedByEmail,
			};
			set(({ resumes }) => ({
				resumes: [resume, ...resumes.filter((item) => item.email !== email)],
			}));
			void keep();
		},
		removeResume: (email) => {
			set(({ resumes }) => ({
				resumes: resumes.filter((item) => item.email !== email),
			}));
			void keep();
		},
	};
});

/** A resume saved before resumes had parts was one block of text: it becomes the summary. */
function upgradeResume(
	stored: IResume | (IResume & { text?: string }),
): IResume {
	if ('experiences' in stored && Array.isArray(stored.experiences)) {
		return stored;
	}
	const legacy = stored as IResume & { text?: string };
	return {
		...legacy,
		summary: legacy.text ?? '',
		skills: [],
		experiences: [],
		education: [],
	};
}

/** Await this before the app renders, so the resumes kept in this browser are there from the first paint. */
export async function initEoh() {
	try {
		const stored = await getEohData();
		if (stored) {
			useEohStore.setState({
				resumes: stored.resumes.map(upgradeResume),
			});
		}
	} catch (error) {
		console.warn('Saved resumes not read', error);
	}
}
