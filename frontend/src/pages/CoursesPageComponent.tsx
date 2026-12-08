import { useState } from 'react';

import { AssignCourseFormComponent } from '@/components/courses/AssignCourseFormComponent';
import { CourseTableComponent } from '@/components/courses/CourseTableComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { type ICourse } from '@/data/courses';
import { matchesSearch } from '@/lib/search';
import { useCoursesStore } from '@/store/courses.store';

type CourseTab = 'All courses' | 'Required' | 'In progress' | 'Completed';

const filters: Record<CourseTab, (course: ICourse) => boolean> = {
	'All courses': () => true,
	Required: (course) => course.type === 'Required',
	'In progress': (course) =>
		course.completedLessons.length > 0 &&
		course.completedLessons.length < course.lessons.length,
	Completed: (course) =>
		course.completedLessons.length === course.lessons.length,
};

export function CoursesPageComponent() {
	const courses = useCoursesStore((state) => state.courses);
	const [tab, setTab] = useState<CourseTab>('All courses');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	return (
		<>
			<PageHeaderComponent
				title="Courses"
				actionLabel="Assign course"
				onAction={() => setIsFormOpen(true)}
			/>
			<SearchBarComponent
				scope="Courses"
				value={searchTerm}
				onChange={setSearchTerm}
			/>
			<FilterTabsComponent
				label="Course filter"
				value={tab}
				onChange={setTab}
				tabs={(Object.keys(filters) as CourseTab[]).map((value) => ({
					value,
					count: courses.filter(filters[value]).length,
				}))}
			/>
			<CourseTableComponent
				courses={courses.filter(
					(course) =>
						filters[tab](course) &&
						matchesSearch(searchTerm, course.title, course.type),
				)}
			/>
			<DialogLayoutComponent
				title="Assign a course"
				isOpen={isFormOpen}
				onClose={() => setIsFormOpen(false)}
			>
				<AssignCourseFormComponent onDone={() => setIsFormOpen(false)} />
			</DialogLayoutComponent>
		</>
	);
}
