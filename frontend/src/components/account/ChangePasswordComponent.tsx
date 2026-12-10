import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import {
	changePasswordSchema,
	type ChangePasswordValues,
} from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

/** Needs the current password. Every other device is signed out; this one carries on with fresh tokens. */
export function ChangePasswordComponent() {
	const changePassword = useAuthStore((state) => state.changePassword);
	const { control, handleSubmit, formState, reset } =
		initUseForm<ChangePasswordValues>({
			formSchema: changePasswordSchema,
			defaultValues: {
				currentPassword: '',
				newPassword: '',
				confirmPassword: '',
			},
		});

	return (
		<CardLayoutComponent>
			<h2 className="text-2xl font-light">Change password</h2>
			<form
				noValidate
				onSubmit={handleSubmit(async ({ currentPassword, newPassword }) => {
					if (await changePassword(currentPassword, newPassword)) reset();
				})}
			>
				<FormTextInputComponent
					control={control}
					name="currentPassword"
					label="Current password"
					type="password"
					autoComplete="current-password"
				/>
				<FormTextInputComponent
					control={control}
					name="newPassword"
					label="New password"
					type="password"
					autoComplete="new-password"
				/>
				<FormTextInputComponent
					control={control}
					name="confirmPassword"
					label="Confirm new password"
					type="password"
					autoComplete="new-password"
				/>
				<SubmitButtonComponent
					textContent="Change password"
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
		</CardLayoutComponent>
	);
}
