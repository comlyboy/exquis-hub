import { useState } from 'react';
import { Link } from 'react-router';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { CloseIcon } from '@/components/ui/icons';
import { SegmentsComponent } from '@/components/ui/SegmentsComponent';
import { useCoursesStore } from '@/store/courses.store';

/** Optional courses worth your time. Dismissing one hides it until the page reloads. */
export function SuggestedCoursesComponent() {
	const courses = useCoursesStore((state) => state.courses);
	const [dismissedIds, setDismissedIds] = useState<string[]>([]);
	const suggestions = courses
		.filter(
			(course) =>
				course.type !== 'Required' &&
				course.completedLessons.length < course.lessons.length &&
				!dismissedIds.includes(course.id),
		)
		.slice(0, 2);

	return (
		<CardLayoutComponent className="gap-4">
			<div>
				<h2 className="text-2xl font-light">Grow your skills</h2>
				<p className="text-mute">Picked for you</p>
			</div>
			<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
				{suggestions.map((course) => (
					<li
						key={course.id}
						className="flex flex-col gap-3 rounded-3xl border border-rule p-5"
					>
						<div className="flex items-start justify-between gap-3">
							<span className="flex flex-col">
								<span className="text-lg">{course.title}</span>
								<span className="text-[13px] text-mute">
									{course.type} · {course.length}
								</span>
							</span>
							<IconButtonComponent
								label={`Dismiss ${course.title}`}
								icon={CloseIcon}
								onClick={() =>
									setDismissedIds((current) => [...current, course.id])
								}
							/>
						</div>
						<SegmentsComponent
							done={course.completedLessons.length}
							total={course.lessons.length}
						/>
						<Link
							to={`/courses/${course.id}`}
							className="font-medium text-link hover:underline"
						>
							{course.completedLessons.length ? 'Continue' : 'Start'}
						</Link>
					</li>
				))}
				{suggestions.length === 0 && (
					<li className="text-mute">No more suggestions for now.</li>
				)}
			</ul>
		</CardLayoutComponent>
	);
}
