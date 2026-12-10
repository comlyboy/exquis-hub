import { useState, type FormEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { ApiError } from '@/api/api-client';
import { authApi } from '@/api/auth.api';
import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	registerCompanySchema,
	registerPersonalSchema,
	registerSchema,
	type RegisterValues,
} from '@/schemas/auth.schema';
import { initUseForm } from '@/utils/initUseForm';

const steps = [
	{
		title: 'Set up your company',
		subtitle: 'Step 1 of 2. Tell us about you, the company owner.',
	},
	{
		title: 'Your company',
		subtitle: 'Step 2 of 2. Name the company this hub is for.',
	},
];

/** The owner creates the account and the company. Everyone else is invited. */
export function RegisterPageComponent() {
	const navigate = useNavigate();
	const [stepIndex, setStepIndex] = useState(0);
	const [errorMessage, setErrorMessage] = useState('');
	const { control, handleSubmit, trigger, formState } =
		initUseForm<RegisterValues>({
			formSchema: registerSchema,
			defaultValues: { name: '', email: '', password: '', companyName: '' },
		});
	const formValues = useWatch({ control });
	const isPersonalStepValid =
		registerPersonalSchema.safeParse(formValues).success;
	const isCompanyStepValid =
		registerCompanySchema.safeParse(formValues).success;

	const handlePersonalStep = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (await trigger(['name', 'email', 'password'])) setStepIndex(1);
	};

	const handleCompanyStep = handleSubmit(async (values) => {
		setErrorMessage('');
		try {
			await authApi.register(values);
			void navigate(`/verify-email?email=${encodeURIComponent(values.email)}`);
		} catch (error) {
			setErrorMessage(
				error instanceof ApiError ? error.message : 'Could not set up.',
			);
		}
	});

	return (
		<AuthLayoutComponent
			{...steps[stepIndex]!}
			footer="Only the company owner sets up the hub. Everyone else joins by invitation."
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
				<form noValidate onSubmit={handleCompanyStep}>
					<FormTextInputComponent
						control={control}
						name="companyName"
						label="Company name"
						autoComplete="organization"
					/>
					{errorMessage && (
						<p role="alert" className="mb-3 px-2 text-sm text-danger">
							{errorMessage}
						</p>
					)}
					<SubmitButtonComponent
						textContent={formState.isSubmitting ? 'Creating' : 'Create company'}
						isDisabled={!isCompanyStepValid || formState.isSubmitting}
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
