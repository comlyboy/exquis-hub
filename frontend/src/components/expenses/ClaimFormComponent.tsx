import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { expenseCategories } from '@/data/expenses';
import { toOptions } from '@/lib/options';
import { claimSchema, type ClaimValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useExpensesStore } from '@/store/expenses.store';
import { initUseForm } from '@/utils/initUseForm';

export function ClaimFormComponent({ onDone }: { onDone: () => void }) {
	const currentUser = useCurrentUser();
	const submitClaim = useExpensesStore((state) => state.submitClaim);
	const { control, handleSubmit, formState } = initUseForm<ClaimValues>({
		formSchema: claimSchema,
		defaultValues: { purpose: '', category: '', amount: '', date: '' },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				submitClaim({
					...values,
					amount: Number(values.amount),
					submittedBy: currentUser.name,
				});
				useAlertStore.getState().showSuccess('Claim submitted');
				onDone();
			})}
		>
			<FormTextInputComponent
				control={control}
				name="purpose"
				label="What was it for?"
			/>
			<FormSelectInputComponent
				control={control}
				name="category"
				label="Category"
				options={toOptions(expenseCategories)}
			/>
			<FormTextInputComponent control={control} name="amount" label="Amount" />
			<FormTextInputComponent
				control={control}
				name="date"
				label="Date"
				type="date"
			/>
			<SubmitButtonComponent
				textContent="Submit claim"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
