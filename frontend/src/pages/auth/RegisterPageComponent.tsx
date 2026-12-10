import { Link, useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { registerSchema, type RegisterValues } from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

/** Step 1: the owner creates their account. Then they verify their email, then create their business. */
export function RegisterPageComponent() {
	const navigate = useNavigate();
	const register = useAuthStore((state) => state.register);
	const { control, handleSubmit, formState } = initUseForm<RegisterValues>({
		formSchema: registerSchema,
		defaultValues: { name: '', email: '', password: '' },
	});

	return (
		<AuthLayoutComponent
			title="Create your account"
			subtitle="Step 1 of 3. Tell us about you. Then we verify your email and you create your business."
			footer="Create your account, then your business, then invite your people."
		>
			<form
				noValidate
				onSubmit={handleSubmit(async (values) => {
					if (await register(values)) {
						void navigate(
							`/verify-email?email=${encodeURIComponent(values.email)}`,
						);
					}
				})}
			>
				<FormTextInputComponent
					control={control}
					name="name"
					label="Your full name"
					autoComplete="name"
				/>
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
					autoComplete="new-password"
				/>
				<SubmitButtonComponent
					textContent={formState.isSubmitting ? 'Creating' : 'Create account'}
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
			<p className="mt-5 text-center font-semibold">
				<Link to="/login" className="text-link hover:underline">
					I already have an account
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
