import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	ticketPriorities,
	ticketTypes,
	type TicketType,
} from '@/data/help-desk';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { ticketSchema, type TicketValues } from '@/schemas/help-desk.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';
import { useUsersStore } from '@/store/users.store';

interface ITicketFormComponentProps {
	defaultType?: TicketType;
	onDone: (ticketId: string) => void;
}

export function TicketFormComponent({
	defaultType = 'Task',
	onDone,
}: ITicketFormComponentProps) {
	const currentUser = useCurrentUser();
	const createTicket = useTicketsStore((state) => state.createTicket);
	const users = useUsersStore((state) => state.users);
	const { control, handleSubmit, formState } = initUseForm<TicketValues>({
		formSchema: ticketSchema,
		defaultValues: {
			title: '',
			details: '',
			type: defaultType,
			priority: 'Medium',
			dueDate: '',
			assigneeEmail: '',
		},
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				const ticketId = createTicket(values, currentUser.email);
				useAlertStore.getState().showSuccess('Ticket created');
				onDone(ticketId);
			})}
		>
			<FormTextInputComponent control={control} name="title" label="Title" />
			<FormTextareaInputComponent
				control={control}
				name="details"
				label="Details"
			/>
			<FormSelectInputComponent
				control={control}
				name="assigneeEmail"
				label="Assign to"
				options={users
					.filter(
						(user) =>
							user.status === 'Active' && user.email !== currentUser.email,
					)
					.map((user) => ({ value: user.email, label: user.name }))}
			/>
			<FormSelectInputComponent
				control={control}
				name="type"
				label="Type"
				options={toOptions(ticketTypes)}
			/>
			<FormSelectInputComponent
				control={control}
				name="priority"
				label="Priority"
				options={toOptions(ticketPriorities)}
			/>
			<FormTextInputComponent
				control={control}
				name="dueDate"
				label="Due date (optional)"
				type="date"
			/>
			<SubmitButtonComponent
				textContent="Create ticket"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
