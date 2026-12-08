import { useState } from 'react';
import { Link } from 'react-router';

import { AssignCourseFormComponent } from '@/components/courses/AssignCourseFormComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { ArrowIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { type ICourse } from '@/data/courses';
import { DefinedUserPermissions } from '@/data/permissions';
import { matchesSearch } from '@/lib/search';
import { useCanView } from '@/store/auth.store';
import { useCoursesStore } from '@/store/courses.store';

type CourseTab = 'All' | 'Required' | 'In progress' | 'Completed';

const isComplete = (course: ICourse) =>
	course.completedLessons.length === course.lessons.length;

const filters: Record<CourseTab, (course: ICourse) => boolean> = {
	All: () => true,
	Required: (course) => course.type === 'Required',
	'In progress': (course) =>
		course.completedLessons.length > 0 && !isComplete(course),
	Completed: isComplete,
};

export function CoursesPageComponent() {
	const courses = useCoursesStore((state) => state.courses);
	const canAssign = useCanView([DefinedUserPermissions.course.assign]);
	const [tab, setTab] = useState<CourseTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const visible = courses.filter(
		(course) =>
			filters[tab](course) &&
			matchesSearch(searchTerm, course.title, course.type),
	);

	return (
		<>
			<PageHeaderComponent
				title="Courses"
				actionLabel={canAssign ? 'Assign course' : undefined}
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search courses"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			<FilterTabsComponent
				label="Course filter"
				value={tab}
				onChange={setTab}
				tabs={(Object.keys(filters) as CourseTab[]).map((value) => ({
					value,
					count: courses.filter(filters[value]).length,
				}))}
			/>
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
				{visible.map((course) => (
					<CardLayoutComponent key={course.id}>
						<div className="flex justify-between gap-3">
							<h2 className="text-[27px] leading-tight font-light">
								{course.title}
							</h2>
							<Link
								to={`/courses/${course.id}`}
								aria-label={`Open ${course.title}`}
								className="grid size-12 shrink-0 place-items-center rounded-full border border-rule hover:border-ink"
							>
								<ArrowIcon className="size-5" />
							</Link>
						</div>
						<SegmentsComponent
							done={course.completedLessons.length}
							total={course.lessons.length}
						/>
						<p className="mt-auto text-mute">
							{course.type} · {course.completedLessons.length} of{' '}
							{course.lessons.length} lessons · {course.length}
						</p>
					</CardLayoutComponent>
				))}
				{visible.length === 0 && <p className="text-mute">No courses match.</p>}
			</div>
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
