import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { leaveTypes } from '@/data/hr';
import { toOptions } from '@/lib/options';
import { leaveSchema, type LeaveValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useLeaveStore } from '@/store/leave.store';
import { initUseForm } from '@/utils/initUseForm';

export function LeaveFormComponent({ onDone }: { onDone: () => void }) {
	const currentUser = useCurrentUser();
	const requestLeave = useLeaveStore((state) => state.requestLeave);
	const { control, handleSubmit, formState } = initUseForm<LeaveValues>({
		formSchema: leaveSchema,
		defaultValues: { type: '', from: '', to: '' },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				requestLeave({ ...values, employee: currentUser.name });
				useAlertStore.getState().showSuccess('Leave request sent');
				onDone();
			})}
		>
			<FormSelectInputComponent
				control={control}
				name="type"
				label="Type"
				options={toOptions(leaveTypes)}
			/>
			<FormTextInputComponent
				control={control}
				name="from"
				label="First day"
				type="date"
			/>
			<FormTextInputComponent
				control={control}
				name="to"
				label="Last day"
				type="date"
			/>
			<SubmitButtonComponent
				textContent="Send request"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
