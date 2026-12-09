import { create } from 'zustand';

import { departments as initialDepartments } from '@/data/users';

interface IDepartmentsStore {
	departments: string[];
	/** Adds a department typed into a creatable field. Returns the stored name. */
	addDepartment: (name: string) => string;
}

export const useDepartmentsStore = create<IDepartmentsStore>((set, get) => ({
	departments: initialDepartments,
	addDepartment: (name) => {
		const existing = get().departments.find(
			(department) => department.toLowerCase() === name.toLowerCase(),
		);
		if (existing) return existing;
		set(({ departments }) => ({ departments: [...departments, name] }));
		return name;
	},
}));
