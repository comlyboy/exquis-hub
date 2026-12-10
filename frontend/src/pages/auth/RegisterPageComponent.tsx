import { useState, type FormEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	registerBusinessSchema,
	registerPersonalSchema,
	registerSchema,
	type RegisterValues,
} from '@/schemas/auth.schema';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

const steps = [
	{
		title: 'Set up your business',
		subtitle: 'Step 1 of 2. Tell us about you, the business owner.',
	},
	{
		title: 'Your business',
		subtitle: 'Step 2 of 2. Name the business this hub is for.',
	},
];

/** The owner creates the account and the business. Everyone else is invited. */
export function RegisterPageComponent() {
	const navigate = useNavigate();
	const [stepIndex, setStepIndex] = useState(0);
	const register = useAuthStore((state) => state.register);
	const { control, handleSubmit, trigger, formState } =
		initUseForm<RegisterValues>({
			formSchema: registerSchema,
			defaultValues: { name: '', email: '', password: '', businessName: '' },
		});
	const formValues = useWatch({ control });
	const isPersonalStepValid =
		registerPersonalSchema.safeParse(formValues).success;
	const isBusinessStepValid =
		registerBusinessSchema.safeParse(formValues).success;

	const handlePersonalStep = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (await trigger(['name', 'email', 'password'])) setStepIndex(1);
	};

	const handleBusinessStep = handleSubmit(async (values) => {
		if (await register(values)) {
			void navigate(`/verify-email?email=${encodeURIComponent(values.email)}`);
		}
	});

	return (
		<AuthLayoutComponent
			{...steps[stepIndex]!}
			footer="Only the business owner sets up the hub. Everyone else joins by invitation."
		>
			{stepIndex === 0 ? (
				<form noValidate onSubmit={handlePersonalStep}>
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
						textContent="Next"
						isDisabled={!isPersonalStepValid}
					/>
				</form>
			) : (
				<form noValidate onSubmit={handleBusinessStep}>
					<FormTextInputComponent
						control={control}
						name="businessName"
						label="Business name"
						autoComplete="organization"
					/>
					<SubmitButtonComponent
						textContent={
							formState.isSubmitting ? 'Creating' : 'Create business'
						}
						isDisabled={!isBusinessStepValid || formState.isSubmitting}
					/>
					<button
						type="button"
						onClick={() => setStepIndex(0)}
						disabled={formState.isSubmitting}
						className="mt-4 block w-full cursor-pointer text-center text-link hover:underline disabled:opacity-40"
					>
						Back
					</button>
				</form>
			)}
			<p className="mt-5 text-center font-semibold">
				<Link to="/login" className="text-link hover:underline">
					I already have an account
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
