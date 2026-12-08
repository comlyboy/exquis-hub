import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { initUseForm } from '@/hooks/initUseForm';
import {
	priorityOptions,
	taskSchema,
	type TaskValues,
} from '@/schemas/work.schema';

export function TaskFormComponent({
	onSubmit,
}: {
	onSubmit: (values: TaskValues) => void;
}) {
	const { control, handleSubmit, formState } = initUseForm<TaskValues>({
		formSchema: taskSchema,
		defaultValues: {
			title: '',
			description: '',
			priority: 'medium',
			dueDate: '',
		},
	});

	return (
		<form noValidate onSubmit={handleSubmit(onSubmit)}>
			<FormTextInputComponent control={control} name="title" label="Title" />
			<FormTextareaInputComponent
				control={control}
				name="description"
				label="Description"
			/>
			<div className="grid gap-x-4 sm:grid-cols-2">
				<FormSelectInputComponent
					control={control}
					name="priority"
					label="Priority"
					options={priorityOptions}
				/>
				<FormTextInputComponent
					control={control}
					name="dueDate"
					label="Due date"
					type="date"
				/>
			</div>
			<SubmitButtonComponent
				textContent="Create task"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
