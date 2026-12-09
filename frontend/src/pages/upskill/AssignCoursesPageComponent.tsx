import { useState } from 'react';

import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { SearchBarComponent } from '@/components/ui/SearchBarComponent';
import { AssignCourseFormComponent } from '@/components/upskill/AssignCourseFormComponent';
import { AssignmentStatusComponent } from '@/components/upskill/PlanStageComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';
import { formatDate } from '@/lib/format';
import { matchesSearch } from '@/lib/search';
import { isAssignmentOverdue } from '@/lib/upskill';
import { useUpskillStore } from '@/store/upskill.store';
import { useUsersStore } from '@/store/users.store';

/** HR assigns courses here and tracks how they are going across the company. */
export function AssignCoursesPageComponent() {
	const assignments = useUpskillStore((state) => state.assignments);
	const users = useUsersStore((state) => state.users);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormOpen, setIsFormOpen] = useState(false);
	const nameOf = (email: string) =>
		users.find((user) => user.email === email)?.name ?? email;
	const shown = assignments.filter((item) =>
		matchesSearch(
			searchTerm,
			item.title,
			nameOf(item.assigneeEmail),
			item.status,
		),
	);

	return (
		<>
			<UpskillHeaderComponent
				title="Assign courses"
				actionLabel="Assign a course"
				onAction={() => setIsFormOpen(true)}
			/>
			<div className="self-start">
				<SearchBarComponent
					label="Search assignments"
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</div>
			<ul aria-label="Assignments" className="flex flex-col gap-2.5">
				{shown.map((item) => (
					<li
						key={item.id}
						className="flex flex-wrap items-center gap-4 rounded-[40px] border border-rule bg-panel px-6 py-4"
					>
						<span className="flex min-w-0 flex-[1_1_220px] flex-col">
							<span className="text-lg">{item.title}</span>
							<span className="text-[13px] text-mute">
								{nameOf(item.assigneeEmail)}
							</span>
						</span>
						<span className="text-sm text-mute">
							Due {formatDate(item.deadline)}
						</span>
						<AssignmentStatusComponent
							status={item.status}
							isOverdue={isAssignmentOverdue(item)}
						/>
					</li>
				))}
				{shown.length === 0 && (
					<li className="text-mute">No assignments match.</li>
				)}
			</ul>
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
