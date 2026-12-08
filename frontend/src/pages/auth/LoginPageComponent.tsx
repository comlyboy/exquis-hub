import { Link } from 'react-router';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { AuthLayoutComponent } from '@/components/layout/AuthLayoutComponent';
import { initUseForm } from '@/hooks/initUseForm';
import { notifyNotConnected } from '@/lib/not-connected';
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';

export function LoginPageComponent() {
	const { control, handleSubmit, formState } = initUseForm<LoginValues>({
		formSchema: loginSchema,
		defaultValues: { email: '', password: '' },
	});

	return (
		<AuthLayoutComponent
			eyebrow="Welcome back"
			title="Sign in"
			subtitle="Use your company email."
		>
			<form
				noValidate
				onSubmit={handleSubmit(() => notifyNotConnected('Sign in'))}
			>
				<FormTextInputComponent
					control={control}
					name="email"
					label="Email"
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
				<SubmitButtonComponent
					textContent="Sign in"
					isDisabled={!formState.isValid}
				/>
			</form>
			<div className="mt-5 flex justify-between text-sm font-semibold">
				<Link to="/forgot-password" className="text-brand">
					Forgot your password?
				</Link>
				<Link to="/" className="text-mute">
					Preview the workspace
				</Link>
			</div>
		</AuthLayoutComponent>
	);
}
