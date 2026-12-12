import { useState, type FormEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ChevronLeftIcon } from '@/components/ui/icons';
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
		title: 'Create your account',
		subtitle: 'Step 1 of 2. Tell us about you.',
	},
	{
		title: 'Your business',
		subtitle:
			'Step 2 of 2. Name your business. You add roles and invite your people next.',
	},
];

/**
 * Two steps on one page, as in Workinance: who you are, then your business. Nothing is sent until the second step is
 * submitted. That registers you (signed in at once, with a code emailed to confirm your email) and creates the
 * business. If the business fails after registering, you are signed in and this page opens on the business step.
 */
export function RegisterPageComponent() {
	const navigate = useNavigate();
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
	const register = useAuthStore((state) => state.register);
	const createBusiness = useAuthStore((state) => state.createBusiness);
	// Someone already registered who is back to finish the business goes straight to its step.
	const [stepIndex, setStepIndex] = useState(isAuthenticated ? 1 : 0);
	const { control, handleSubmit, trigger, formState } =
		initUseForm<RegisterValues>({
			formSchema: registerSchema,
			defaultValues: {
				name: '',
				email: '',
				password: '',
				businessName: '',
				address: '',
			},
		});
	const values = useWatch({ control });
	const isPersonalStepValid = registerPersonalSchema.safeParse(values).success;
	// Someone already registered only needs the business name; everyone else needs both steps.
	const canSubmitBusiness =
		registerBusinessSchema.safeParse(values).success &&
		(isAuthenticated || isPersonalStepValid);

	const handlePersonalStep = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (await trigger(['name', 'email', 'password'])) setStepIndex(1);
	};

	const handleBusinessStep = handleSubmit(async (submitted) => {
		// Already registered by an earlier attempt on this step (the business failed): do not register twice.
		const isRegistered =
			useAuthStore.getState().isAuthenticated ||
			(await register({
				name: submitted.name,
				email: submitted.email,
				password: submitted.password,
			}));
		if (!isRegistered) return;
		if (
			await createBusiness({
				name: submitted.businessName,
				address: submitted.address || undefined,
			})
		) {
			void navigate('/', { replace: true });
		}
	});

	return (
		<AuthLayoutComponent
			{...steps[stepIndex]}
			footer="Create your account and business, add roles, then invite your people."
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
						textContent="Continue"
						isDisabled={!isPersonalStepValid}
					/>
				</form>
			) : (
				<form noValidate onSubmit={handleBusinessStep}>
					{!isAuthenticated && (
						<button
							type="button"
							onClick={() => setStepIndex(0)}
							className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-link hover:underline"
						>
							<ChevronLeftIcon className="size-4" />
							Back
						</button>
					)}
					<FormTextInputComponent
						control={control}
						name="businessName"
						label="Business name"
					/>
					<FormTextInputComponent
						control={control}
						name="address"
						label="Address (optional)"
						autoComplete="street-address"
					/>
					<SubmitButtonComponent
						textContent={
							formState.isSubmitting ? 'Setting up' : 'Create my business'
						}
						isDisabled={!canSubmitBusiness || formState.isSubmitting}
					/>
				</form>
			)}
			{!isAuthenticated && (
				<p className="mt-5 text-center font-semibold">
					<Link to="/login" className="text-link hover:underline">
						I already have an account
					</Link>
				</p>
			)}
		</AuthLayoutComponent>
	);
}
