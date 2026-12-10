import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	forgotPasswordSchema,
	resetPasswordSchema,
	type ForgotPasswordValues,
	type ResetPasswordValues,
} from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

function RequestCodeFormComponent({
	onSent,
}: {
	onSent: (email: string) => void;
}) {
	const requestPasswordReset = useAuthStore(
		(state) => state.requestPasswordReset,
	);
	const { control, handleSubmit, formState } =
		initUseForm<ForgotPasswordValues>({
			formSchema: forgotPasswordSchema,
			defaultValues: { email: '' },
		});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(async ({ email }) => {
				if (await requestPasswordReset(email)) onSent(email);
			})}
		>
			<FormTextInputComponent
				control={control}
				name="email"
				label="Work email"
				type="email"
				autoComplete="username"
			/>
			<SubmitButtonComponent
				textContent={formState.isSubmitting ? 'Sending' : 'Send code'}
				isDisabled={!formState.isValid || formState.isSubmitting}
			/>
		</form>
	);
}

function NewPasswordFormComponent({ email }: { email: string }) {
	const navigate = useNavigate();
	const resetPassword = useAuthStore((state) => state.resetPassword);
	const { control, handleSubmit, formState } = initUseForm<ResetPasswordValues>(
		{
			formSchema: resetPasswordSchema,
			defaultValues: {
				verificationCode: '',
				password: '',
				confirmPassword: '',
			},
		},
	);

	return (
		<form
			noValidate
			onSubmit={handleSubmit(async ({ verificationCode, password }) => {
				if (await resetPassword({ email, verificationCode, password })) {
					void navigate('/login');
				}
			})}
		>
			<FormTextInputComponent
				control={control}
				name="verificationCode"
				label="6 digit code"
				autoComplete="one-time-code"
			/>
			<FormTextInputComponent
				control={control}
				name="password"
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
				textContent={formState.isSubmitting ? 'Saving' : 'Set password'}
				isDisabled={!formState.isValid || formState.isSubmitting}
			/>
		</form>
	);
}

export function ForgotPasswordPageComponent() {
	const [sentTo, setSentTo] = useState<string | null>(null);

	return (
		<AuthLayoutComponent
			title={sentTo ? 'Check your email' : 'Reset password'}
			subtitle={
				sentTo
					? `If ${sentTo} has an account, a code is on its way. It works for 15 minutes.`
					: 'We will email you a code. An invited person uses it to set a first password.'
			}
		>
			{sentTo ? (
				<NewPasswordFormComponent email={sentTo} />
			) : (
				<RequestCodeFormComponent onSent={setSentTo} />
			)}
			<p className="mt-5 text-center font-semibold">
				<Link to="/login" className="text-link hover:underline">
					Back to sign in
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
