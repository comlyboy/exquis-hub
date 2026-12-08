import { Link } from 'react-router';

import { DataTableComponent } from '@/components/ui/DataTableComponent';
import { ProgressBarComponent } from '@/components/ui/ProgressBarComponent';
import { type ICourse } from '@/data/courses';

function actionLabel(course: ICourse) {
	if (course.completedLessons.length === course.lessons.length) return 'Review';
	return course.completedLessons.length ? 'Continue' : 'Start';
}

export function CourseTableComponent({ courses }: { courses: ICourse[] }) {
	return (
		<DataTableComponent
			caption="Courses"
			rows={courses}
			rowKey={(course) => course.id}
			emptyMessage="No courses match."
			columns={[
				{
					header: 'Course',
					cell: (course) => (
						<Link
							to={`/courses/${course.id}`}
							className="font-semibold text-brand-text"
						>
							{course.title}
						</Link>
					),
				},
				{
					header: 'Type',
					cell: (course) => <span className="text-mute">{course.type}</span>,
				},
				{ header: 'Length', cell: (course) => course.length },
				{
					header: 'Progress',
					cell: (course) => (
						<ProgressBarComponent
							done={course.completedLessons.length}
							total={course.lessons.length}
						/>
					),
				},
				{
					header: 'Action',
					cell: (course) => (
						<Link
							to={`/courses/${course.id}`}
							className="inline-block rounded-[3px] border border-edge px-3.5 py-2 text-sm font-semibold hover:border-brand"
						>
							{actionLabel(course)}
						</Link>
					),
				},
			]}
		/>
	);
}
