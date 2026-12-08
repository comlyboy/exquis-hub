import { toast } from 'sonner';

import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { DefinedUserPermissions } from '@/data/permissions';
import { ticketCategories } from '@/data/tickets';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { ticketSchema, type TicketValues } from '@/schemas/modules.schema';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useTicketsStore } from '@/store/tickets.store';

export function TicketFormComponent({ onDone }: { onDone: () => void }) {
	const currentUser = useCurrentUser();
	const canRaiseForOthers = useCanView([DefinedUserPermissions.ticket.viewAll]);
	const createTicket = useTicketsStore((state) => state.createTicket);
	const { control, handleSubmit, formState } = initUseForm<TicketValues>({
		formSchema: ticketSchema,
		defaultValues: {
			requester: currentUser.name,
			category: '',
			subject: '',
		},
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				createTicket(values);
				toast.success('Ticket created');
				onDone();
			})}
		>
			{canRaiseForOthers && (
				<FormTextInputComponent
					control={control}
					name="requester"
					label="Requester name"
				/>
			)}
			<FormSelectInputComponent
				control={control}
				name="category"
				label="Category"
				options={toOptions(ticketCategories)}
			/>
			<FormTextareaInputComponent
				control={control}
				name="subject"
				label="Description"
			/>
			<SubmitButtonComponent
				textContent="Create ticket"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
