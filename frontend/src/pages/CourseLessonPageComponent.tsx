import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { LessonViewComponent } from '@/components/courses/LessonViewComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { StatComponent } from '@/components/ui/StatComponent';
import { dummyQuizzes, type ICourse } from '@/data/courses';
import { NotFoundPageComponent } from '@/pages/NotFoundPageComponent';
import { useCoursesStore } from '@/store/courses.store';

function CoursePlayerComponent({ course }: { course: ICourse }) {
	const navigate = useNavigate();
	const completeLesson = useCoursesStore((state) => state.completeLesson);
	const firstUnfinished = course.lessons.findIndex(
		(_, index) => !course.completedLessons.includes(index),
	);
	const [lesson, setLesson] = useState(Math.max(firstUnfinished, 0));

	return (
		<>
			<PageHeaderComponent title={course.title}>
				<ButtonComponent onClick={() => navigate('/courses')}>
					All courses
				</ButtonComponent>
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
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
				<CardLayoutComponent variant="accent">
					<StatComponent
						size="panel"
						label="Your progress"
						value={course.completedLessons.length}
						unit={`of ${course.lessons.length}`}
					/>
					<ol className="flex flex-col gap-2.5">
						{course.lessons.map((title, index) => (
							<li key={title}>
								<button
									type="button"
									aria-current={index === lesson}
									onClick={() => setLesson(index)}
									className={parseClassnames(
										'flex w-full cursor-pointer items-center gap-3.5 rounded-full py-2.5 pr-5 pl-2.5 text-left',
										{
											'bg-on-accent text-chip': index === lesson,
											'bg-chip text-on-chip': index !== lesson,
										},
									)}
								>
									<span className="grid size-9 shrink-0 place-items-center rounded-full border border-current text-sm">
										{course.completedLessons.includes(index) ? '✓' : index + 1}
									</span>
									{title}
								</button>
							</li>
						))}
					</ol>
				</CardLayoutComponent>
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
