import { create } from 'zustand';

import { dummyResumes, type IResume } from '@/data/eoh';

interface IEohStore {
	resumes: IResume[];
	/** Adds a resume, or replaces the one the person already has. */
	saveResume: (
		resume: Omit<IResume, 'updatedAt' | 'updatedByEmail'>,
		changedByEmail: string,
	) => void;
	removeResume: (email: string) => void;
}

/** Sample resumes, in memory only, until resumes come from the server. */
export const useEohStore = create<IEohStore>((set) => {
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
		},
		removeResume: (email) => {
			set(({ resumes }) => ({
				resumes: resumes.filter((item) => item.email !== email),
			}));
		},
	};
});
