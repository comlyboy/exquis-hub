import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	billingCycles,
	currencies,
	subscriptionCategories,
	type BillingCycle,
} from '@/data/subscriptions';
import { toOptions } from '@/lib/options';
import {
	subscriptionSchema,
	type SubscriptionValues,
} from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useCurrentUser } from '@/store/auth.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

export function SubscriptionFormComponent({
	onDone,
}: {
	onDone: (id: string) => void;
}) {
	const currentUser = useCurrentUser();
	const users = useUsersStore((state) => state.users);
	const addSubscription = useSubscriptionsStore(
		(state) => state.addSubscription,
	);
	const { control, handleSubmit, formState, watch } =
		initUseForm<SubscriptionValues>({
			formSchema: subscriptionSchema,
			defaultValues: {
				vendor: '',
				name: '',
				category: '',
				billingCycle: 'Monthly',
				currency: 'USD',
				amount: '',
				seatsBought: '1',
				ownerEmail: currentUser.email,
				renewalDate: '',
				paymentMethod: '',
				adminUrl: '',
			},
		});
	const isUsageBased = watch('billingCycle') === 'Usage based';

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				const id = addSubscription({
					vendor: values.vendor,
					name: values.name,
					category: values.category,
					billingCycle: values.billingCycle as BillingCycle,
					currency: values.currency,
					amount:
						values.billingCycle === 'Usage based'
							? null
							: Number(values.amount || 0),
					seatsBought: Number(values.seatsBought),
					ownerEmail: values.ownerEmail,
					renewalDate: values.renewalDate,
					paymentMethod: values.paymentMethod,
					adminUrl: values.adminUrl,
				});
				useAlertStore.getState().showSuccess('Subscription added');
				onDone(id);
			})}
		>
			<FormTextInputComponent control={control} name="vendor" label="Vendor" />
			<FormTextInputComponent
				control={control}
				name="name"
				label="Plan or account"
			/>
			<FormSelectInputComponent
				control={control}
				name="category"
				label="Category"
				options={toOptions(subscriptionCategories)}
			/>
			<FormSelectInputComponent
				control={control}
				name="billingCycle"
				label="Billing cycle"
				options={toOptions(billingCycles)}
			/>
			<FormSelectInputComponent
				control={control}
				name="currency"
				label="Currency"
				options={currencies.map(({ code, label }) => ({
					value: code,
					label,
				}))}
			/>
			{!isUsageBased && (
				<FormTextInputComponent
					control={control}
					name="amount"
					label="Price each cycle"
					type="number"
				/>
			)}
			<FormTextInputComponent
				control={control}
				name="seatsBought"
				label="Seats"
				type="number"
			/>
			<FormSelectInputComponent
				control={control}
				name="ownerEmail"
				label="Owner"
				options={users.map((user) => ({
					value: user.email,
					label: user.name,
				}))}
			/>
			<FormTextInputComponent
				control={control}
				name="renewalDate"
				label="Next renewal"
				type="date"
			/>
			<FormTextInputComponent
				control={control}
				name="paymentMethod"
				label="Payment method label (never a card number)"
			/>
			<FormTextInputComponent
				control={control}
				name="adminUrl"
				label="Vendor admin link (optional)"
				type="url"
			/>
			<SubmitButtonComponent
				textContent="Add subscription"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
