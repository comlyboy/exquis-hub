import { useState } from 'react';

import { ApiError, setTokens } from '@/api/api-client';
import { authApi } from '@/api/auth.api';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { initUseForm } from '@/hooks/initUseForm';
import {
	changePasswordSchema,
	type ChangePasswordValues,
} from '@/schemas/auth.schema';
import { useAlertStore } from '@/store/alert.store';

/** Needs the current password. Every other device is signed out; this one carries on with fresh tokens. */
export function ChangePasswordComponent() {
	const [errorMessage, setErrorMessage] = useState('');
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
					setErrorMessage('');
					try {
						const { data } = await authApi.changePassword(
							currentPassword,
							newPassword,
						);
						await setTokens({
							token: data!.token,
							refreshToken: data!.refreshToken,
						});
						useAlertStore
							.getState()
							.showSuccess('Password changed. Other devices are signed out.');
						reset();
					} catch (error) {
						setErrorMessage(
							error instanceof ApiError
								? error.message
								: 'Could not change the password.',
						);
					}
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
				{errorMessage && (
					<p role="alert" className="mb-3 px-2 text-sm text-danger">
						{errorMessage}
					</p>
				)}
				<SubmitButtonComponent
					textContent="Change password"
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
		</CardLayoutComponent>
	);
}
