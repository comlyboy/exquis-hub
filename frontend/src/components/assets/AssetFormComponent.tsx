import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { assetTypes } from '@/data/assets';
import { initUseForm } from '@/hooks/initUseForm';
import { toOptions } from '@/lib/options';
import { assetSchema, type AssetValues } from '@/schemas/modules.schema';
import { useAlertStore } from '@/store/alert.store';
import { useAssetsStore } from '@/store/assets.store';
import { useUsersStore } from '@/store/users.store';

const NOBODY = 'Nobody yet';

export function AssetFormComponent({ onDone }: { onDone: () => void }) {
	const addAsset = useAssetsStore((state) => state.addAsset);
	const users = useUsersStore((state) => state.users);
	const { control, handleSubmit, formState } = initUseForm<AssetValues>({
		formSchema: assetSchema,
		defaultValues: { name: '', serialNumber: '', type: '', holder: NOBODY },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				addAsset({
					...values,
					holder: values.holder === NOBODY ? null : values.holder,
				});
				useAlertStore.getState().showSuccess('Asset added');
				onDone();
			})}
		>
			<FormTextInputComponent control={control} name="name" label="Item name" />
			<FormTextInputComponent
				control={control}
				name="serialNumber"
				label="Serial number"
			/>
			<FormSelectInputComponent
				control={control}
				name="type"
				label="Type"
				options={toOptions(assetTypes)}
			/>
			<FormSelectInputComponent
				control={control}
				name="holder"
				label="Assign to"
				options={toOptions([NOBODY, ...users.map((user) => user.name)])}
			/>
			<SubmitButtonComponent
				textContent="Add asset"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
