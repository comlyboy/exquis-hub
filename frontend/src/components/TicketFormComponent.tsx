import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { initUseForm } from '@/hooks/initUseForm';
import {
	priorityOptions,
	ticketCategoryOptions,
	ticketSchema,
	type TicketValues,
} from '@/schemas/work.schema';

export function TicketFormComponent({
	onSubmit,
}: {
	onSubmit: (values: TicketValues) => void;
}) {
	const { control, handleSubmit, formState } = initUseForm<TicketValues>({
		formSchema: ticketSchema,
		defaultValues: {
			subject: '',
			category: '',
			priority: 'medium',
			description: '',
		},
	});

	return (
		<form noValidate onSubmit={handleSubmit(onSubmit)}>
			<FormTextInputComponent
				control={control}
				name="subject"
				label="Subject"
			/>
			<div className="grid gap-x-4 sm:grid-cols-2">
				<FormSelectInputComponent
					control={control}
					name="category"
					label="Category"
					options={ticketCategoryOptions}
				/>
				<FormSelectInputComponent
					control={control}
					name="priority"
					label="Priority"
					options={priorityOptions}
				/>
			</div>
			<FormTextareaInputComponent
				control={control}
				name="description"
				label="What happened?"
			/>
			<SubmitButtonComponent
				textContent="Raise ticket"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
