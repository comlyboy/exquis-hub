import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { type ISubscription } from '@/data/subscriptions';
import { seatSchema, type SeatValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useSubscriptionsStore } from '@/store/subscriptions.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

export function SeatFormComponent({
	subscription,
}: {
	subscription: ISubscription;
}) {
	const users = useUsersStore((state) => state.users);
	const assignSeat = useSubscriptionsStore((state) => state.assignSeat);
	const { control, handleSubmit, formState, reset } = initUseForm<SeatValues>({
		formSchema: seatSchema,
		defaultValues: { email: '' },
	});
	const candidates = users.filter(
		(user) =>
			user.status !== 'Deactivated' &&
			!subscription.seatEmails.includes(user.email),
	);

	return (
		<form
			noValidate
			onSubmit={handleSubmit(({ email }) => {
				assignSeat(subscription.id, email);
				useAlertStore.getState().showSuccess('Seat assigned');
				reset();
			})}
		>
			<FormSelectInputComponent
				control={control}
				name="email"
				label="Give a seat to"
				options={candidates.map((user) => ({
					value: user.email,
					label: user.name,
				}))}
			/>
			<SubmitButtonComponent
				textContent="Assign seat"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
