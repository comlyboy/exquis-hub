import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { ApiError } from '@/api/api-client';
import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

export function LoginPageComponent() {
	const navigate = useNavigate();
	const signIn = useAuthStore((state) => state.signIn);
	const [errorMessage, setErrorMessage] = useState('');
	const { control, handleSubmit, formState } = initUseForm<LoginValues>({
		formSchema: loginSchema,
		defaultValues: { email: '', password: '' },
	});

	return (
		<AuthLayoutComponent
			title="Welcome back"
			subtitle="Sign in with your work email."
		>
			<form
				noValidate
				onSubmit={handleSubmit(async ({ email, password }) => {
					setErrorMessage('');
					try {
						await signIn(email, password);
						navigate('/');
					} catch (error) {
						// The owner who registered but never entered the emailed code goes on to do it.
						if (
							error instanceof ApiError &&
							error.statusCode === 403 &&
							error.message.startsWith('Verify your email first')
						) {
							void navigate(`/verify-email?email=${encodeURIComponent(email)}`);
							return;
						}
						setErrorMessage(
							error instanceof ApiError ? error.message : 'Could not sign in.',
						);
					}
				})}
			>
				<FormTextInputComponent
					control={control}
					name="email"
					label="Work email"
					type="email"
					autoComplete="username"
				/>
				<FormTextInputComponent
					control={control}
					name="password"
					label="Password"
					type="password"
					autoComplete="current-password"
				/>
				{errorMessage && (
					<p role="alert" className="mb-3 px-2 text-sm text-danger">
						{errorMessage}
					</p>
				)}
				<SubmitButtonComponent
					textContent={formState.isSubmitting ? 'Signing in' : 'Sign in'}
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
			<p className="mt-5 text-center font-semibold">
				<Link to="/forgot-password" className="text-link hover:underline">
					I forgot my password
				</Link>
			</p>
			<p className="mt-3 text-center font-semibold">
				<Link to="/register" className="text-link hover:underline">
					Set up a new company
				</Link>
			</p>
			<p className="mt-3 text-center text-[13px] text-mute">
				New here? Use &quot;I forgot my password&quot; to set your first
				password with the code from your invitation.
			</p>
		</AuthLayoutComponent>
	);
}
