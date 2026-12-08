import { Link } from 'react-router';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { AuthLayoutComponent } from '@/components/layout/AuthLayoutComponent';
import { initUseForm } from '@/hooks/initUseForm';
import { notifyNotConnected } from '@/lib/not-connected';
import {
	forgotPasswordSchema,
	type ForgotPasswordValues,
} from '@/schemas/auth.schema';

export function ForgotPasswordPageComponent() {
	const { control, handleSubmit, formState } =
		initUseForm<ForgotPasswordValues>({
			formSchema: forgotPasswordSchema,
			defaultValues: { email: '' },
		});

	return (
		<AuthLayoutComponent
			eyebrow="Account recovery"
			title="Reset password"
			subtitle="We will email you a link to choose a new one."
		>
			<form
				noValidate
				onSubmit={handleSubmit(() => notifyNotConnected('Password reset'))}
			>
				<FormTextInputComponent
					control={control}
					name="email"
					label="Email"
					type="email"
					autoComplete="username"
				/>
				<SubmitButtonComponent
					textContent="Send link"
					isDisabled={!formState.isValid}
				/>
			</form>
			<p className="mt-5 text-sm font-semibold">
				<Link to="/login" className="text-brand">
					Back to sign in
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
