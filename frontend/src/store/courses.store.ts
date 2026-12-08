import { create } from 'zustand';

import { dummyCourses, type ICourse } from '@/data/courses';

interface ICoursesStore {
	courses: ICourse[];
	completeLesson: (courseId: string, lesson: number) => void;
}

export const useCoursesStore = create<ICoursesStore>((set) => ({
	courses: dummyCourses,
	completeLesson: (courseId, lesson) =>
		set(({ courses }) => ({
			courses: courses.map((course) =>
				course.id === courseId && !course.completedLessons.includes(lesson)
					? {
							...course,
							completedLessons: [...course.completedLessons, lesson],
						}
					: course,
			),
		})),
}));
