import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { chargeSchema, type ChargeValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';
import { initUseForm } from '@/utils/initUseForm';

export function ChargeFormComponent({
	subscriptionId,
	onDone,
}: {
	subscriptionId: string;
	onDone: () => void;
}) {
	const addCharge = useSubscriptionsStore((state) => state.addCharge);
	const { control, handleSubmit, formState } = initUseForm<ChargeValues>({
		formSchema: chargeSchema,
		defaultValues: { month: '', amount: '', invoiceReference: '' },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				addCharge(subscriptionId, {
					month: values.month,
					amount: Number(values.amount),
					invoiceReference: values.invoiceReference,
				});
				useAlertStore.getState().showSuccess('Charge logged');
				onDone();
			})}
		>
			<FormTextInputComponent
				control={control}
				name="month"
				label="Month billed"
				type="month"
			/>
			<FormTextInputComponent
				control={control}
				name="amount"
				label="Amount"
				type="number"
			/>
			<FormTextInputComponent
				control={control}
				name="invoiceReference"
				label="Invoice reference (optional)"
			/>
			<SubmitButtonComponent
				textContent="Log charge"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
