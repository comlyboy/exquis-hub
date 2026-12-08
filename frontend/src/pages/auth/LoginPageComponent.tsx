import { Link, useNavigate } from 'react-router';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { AuthLayoutComponent } from '@/components/layout/AuthLayoutComponent';
import { initUseForm } from '@/hooks/initUseForm';
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';

export function LoginPageComponent() {
	const navigate = useNavigate();
	const { control, handleSubmit, formState } = initUseForm<LoginValues>({
		formSchema: loginSchema,
		defaultValues: { email: '', password: '' },
	});

	return (
		<AuthLayoutComponent
			title="Good to see you"
			subtitle="Sign in with your work email."
		>
			{/* No server yet: any valid email and password opens the app. */}
			<form noValidate onSubmit={handleSubmit(() => navigate('/'))}>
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
				<SubmitButtonComponent
					textContent="Sign in"
					isDisabled={!formState.isValid}
				/>
			</form>
			<p className="mt-5 text-center font-semibold">
				<Link to="/forgot-password" className="text-brand-text hover:underline">
					I forgot my password
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
