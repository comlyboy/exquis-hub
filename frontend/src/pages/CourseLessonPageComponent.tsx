import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { LessonViewComponent } from '@/components/courses/LessonViewComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyQuizzes, type ICourse } from '@/data/courses';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { useCoursesStore } from '@/store/courses.store';

function CoursePlayerComponent({ course }: { course: ICourse }) {
	const completeLesson = useCoursesStore((state) => state.completeLesson);
	const firstUnfinished = course.lessons.findIndex(
		(_, index) => !course.completedLessons.includes(index),
	);
	const [lesson, setLesson] = useState(Math.max(firstUnfinished, 0));

	return (
		<>
			<PageHeaderComponent
				title={course.title}
				links={
					<Link
						to="/courses"
						className="font-semibold text-brand-text hover:underline"
					>
						All courses
					</Link>
				}
			/>
			<div className="flex flex-wrap items-start gap-5 px-4 pt-5 sm:px-8">
				<div className="min-w-0 flex-[999_1_520px]">
					<LessonViewComponent
						key={lesson}
						title={course.lessons[lesson] ?? ''}
						quiz={dummyQuizzes[course.id]?.[lesson]}
						isComplete={course.completedLessons.includes(lesson)}
						onComplete={() => {
							completeLesson(course.id, lesson);
							setLesson(Math.min(lesson + 1, course.lessons.length - 1));
						}}
					/>
				</div>
				<aside className="flex-[1_1_300px] bg-contrast p-6 text-on-contrast">
					<h2 className="mb-4 text-lg font-semibold">
						Your progress: {course.completedLessons.length} of{' '}
						{course.lessons.length}
					</h2>
					<ol>
						{course.lessons.map((title, index) => (
							<li key={title}>
								<button
									type="button"
									aria-current={index === lesson}
									onClick={() => setLesson(index)}
									className={parseClassnames(
										'flex w-full cursor-pointer items-center gap-3.5 border-b border-on-contrast/15 px-4 py-3 text-left',
										{
											'bg-brand': index === lesson,
											'bg-contrast-soft': index !== lesson,
										},
									)}
								>
									<span className="grid size-7 shrink-0 place-items-center rounded-full border border-on-contrast text-[13px]">
										{course.completedLessons.includes(index) ? '✓' : index + 1}
									</span>
									{title}
								</button>
							</li>
						))}
					</ol>
				</aside>
			</div>
		</>
	);
}

export function CourseLessonPageComponent() {
	const { courseId } = useParams();
	const course = useCoursesStore((state) =>
		state.courses.find((item) => item.id === courseId),
	);

	return course ? (
		<CoursePlayerComponent key={course.id} course={course} />
	) : (
		<NotFoundPageComponent />
	);
}
