import { useController } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { initUseForm } from '@/hooks/initUseForm';
import {
	assignCourseSchema,
	type AssignCourseValues,
} from '@/schemas/upskill.schema';
import { useUpskillStore } from '@/store/upskill.store';
import { useUsersStore } from '@/store/users.store';

export function AssignCourseFormComponent({ onDone }: { onDone: () => void }) {
	const assignCourse = useUpskillStore((state) => state.assignCourse);
	const users = useUsersStore((state) => state.users);
	const { control, handleSubmit, formState } = initUseForm<AssignCourseValues>({
		formSchema: assignCourseSchema,
		defaultValues: {
			title: '',
			description: '',
			link: '',
			deadline: '',
			assigneeEmails: [],
		},
	});
	const { field } = useController({ control, name: 'assigneeEmails' });

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ assigneeEmails, ...course }) => {
				assignCourse(assigneeEmails, course);
				toast.success('Course assigned');
				onDone();
			})}
		>
			<FormTextInputComponent
				control={control}
				name="title"
				label="Course title"
			/>
			<FormTextareaInputComponent
				control={control}
				name="description"
				label="Description"
			/>
			<FormTextInputComponent
				control={control}
				name="link"
				label="Link to the course"
				type="url"
			/>
			<FormTextInputComponent
				control={control}
				name="deadline"
				label="Deadline"
				type="date"
			/>
			<fieldset className="mb-5">
				<legend className="mb-1.5 px-2 text-sm text-mute">Assign to</legend>
				<div className="flex max-h-44 flex-col gap-2 overflow-y-auto">
					{users
						.filter((user) => user.status !== 'Deactivated')
						.map((user) => (
							<label
								key={user.email}
								className="flex items-center gap-3 rounded-full border border-rule px-5 py-2.5"
							>
								<input
									type="checkbox"
									checked={field.value.includes(user.email)}
									onChange={(event) => {
										field.onChange(
											event.target.checked
												? [...field.value, user.email]
												: field.value.filter((email) => email !== user.email),
										);
										field.onBlur();
									}}
									className="size-5 accent-accent"
								/>
								{user.name}
							</label>
						))}
				</div>
			</fieldset>
			<SubmitButtonComponent
				textContent="Assign course"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
