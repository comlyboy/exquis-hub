import { FormMultiSelectInputComponent } from '@/components/forms/FormMultiSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { initUseForm } from '@/hooks/initUseForm';
import {
	assignCourseSchema,
	type AssignCourseValues,
} from '@/schemas/upskill.schema';
import { useAlertStore } from '@/store/alert.store';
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

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ assigneeEmails, ...course }) => {
				assignCourse(assigneeEmails, course);
				useAlertStore.getState().showSuccess('Course assigned');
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
			<FormMultiSelectInputComponent
				control={control}
				name="assigneeEmails"
				label="Assign to"
				options={users
					.filter((user) => user.status !== 'Deactivated')
					.map((user) => ({ value: user.email, label: user.name }))}
			/>
			<SubmitButtonComponent
				textContent="Assign course"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
