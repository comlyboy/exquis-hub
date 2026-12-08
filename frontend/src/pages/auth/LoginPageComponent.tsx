import { Link, useNavigate } from 'react-router';

import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { AuthLayoutComponent } from '@/components/layout/AuthLayoutComponent';
import { initUseForm } from '@/hooks/initUseForm';
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';

export function LoginPageComponent() {
	const navigate = useNavigate();
	const signIn = useAuthStore((state) => state.signIn);
	const { control, handleSubmit, formState, setError } =
		initUseForm<LoginValues>({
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
				onSubmit={handleSubmit(({ email }) => {
					const refusal = signIn(email);
					if (refusal) {
						setError('email', { message: refusal });
						return;
					}
					navigate('/');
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
				<SubmitButtonComponent
					textContent="Sign in"
					isDisabled={!formState.isValid}
				/>
			</form>
			<p className="mt-4 text-center text-[13px] text-mute">
				Demo accounts, any password: ada@ (admin), mary@ (IT), femi@ (employee),
				all at exquisappfactory.com
			</p>
			<p className="mt-5 text-center font-semibold">
				<Link to="/forgot-password" className="text-link hover:underline">
					I forgot my password
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
