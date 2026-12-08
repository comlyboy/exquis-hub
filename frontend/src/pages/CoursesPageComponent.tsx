import { useState } from 'react';
import { Link } from 'react-router';

import { AssignCourseFormComponent } from '@/components/courses/AssignCourseFormComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { FilterTabsComponent } from '@/components/ui/FilterTabsComponent';
import { ArrowIcon, PlayIcon } from '@/components/ui/icons';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { StatComponent } from '@/components/ui/StatComponent';
import { type ICourse } from '@/data/courses';
import { matchesSearch } from '@/lib/search';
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
	const [tab, setTab] = useState<CourseTab>('All');
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);

	const featured = courses.find((course) => !isComplete(course));
	const visible = courses.filter(
		(course) =>
			filters[tab](course) &&
			matchesSearch(searchTerm, course.title, course.type),
	);

	return (
		<>
			<PageHeaderComponent
				title="Courses"
				actionLabel="Assign course"
				onAction={() => setIsFormOpen(true)}
			>
				<SearchBarComponent
					label="Search courses"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</PageHeaderComponent>
			{featured && (
				<CardLayoutComponent variant="accent">
					<div className="flex justify-between gap-4">
						<h2 className="text-[34px] leading-tight font-normal">
							{featured.title}
						</h2>
						<Link
							to={`/courses/${featured.id}`}
							aria-label={`Resume ${featured.title}`}
							className="grid size-14 shrink-0 place-items-center rounded-full bg-on-accent text-chip"
						>
							<PlayIcon className="size-5" />
						</Link>
					</div>
					<div className="flex flex-wrap gap-3">
						{featured.lessons.map((lesson, index) => (
							<ChipComponent
								key={lesson}
								title={lesson}
								detail={
									featured.completedLessons.includes(index) ? '✓ Done' : 'To do'
								}
							/>
						))}
					</div>
					<div className="flex flex-wrap gap-14">
						<StatComponent
							size="panel"
							label="Lessons done"
							value={featured.completedLessons.length}
							unit={`of ${featured.lessons.length}`}
						/>
						<StatComponent
							size="panel"
							label="Progress"
							value={Math.round(
								(featured.completedLessons.length / featured.lessons.length) *
									100,
							)}
							unit="%"
						/>
					</div>
				</CardLayoutComponent>
			)}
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
