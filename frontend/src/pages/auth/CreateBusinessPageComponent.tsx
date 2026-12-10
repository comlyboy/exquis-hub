import { useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	createBusinessSchema,
	type CreateBusinessValues,
} from '@/schemas/auth.schema';
import { useAuthStore, useCurrentUser } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

/** Step 3: the verified owner names their business. It gets its own roles, and they become its owner. */
export function CreateBusinessPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const createBusiness = useAuthStore((state) => state.createBusiness);
	const signOut = useAuthStore((state) => state.signOut);
	const { control, handleSubmit, formState } =
		initUseForm<CreateBusinessValues>({
			formSchema: createBusinessSchema,
			defaultValues: { businessName: '' },
		});

	return (
		<AuthLayoutComponent
			title="Create your business"
			subtitle={`Step 3 of 3. Welcome, ${currentUser.firstName}. Name your business to get started.`}
			footer="Then invite your people from Users."
		>
			<form
				noValidate
				onSubmit={handleSubmit(async ({ businessName }) => {
					if (await createBusiness(businessName)) {
						void navigate('/', { replace: true });
					}
				})}
			>
				<FormTextInputComponent
					control={control}
					name="businessName"
					label="Business name"
					autoComplete="organization"
				/>
				<SubmitButtonComponent
					textContent={formState.isSubmitting ? 'Creating' : 'Create business'}
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
			<p className="mt-5 text-center">
				<button
					type="button"
					onClick={async () => {
						await signOut();
						void navigate('/login');
					}}
					className="cursor-pointer font-semibold text-link hover:underline"
				>
					Not you? Sign out
				</button>
			</p>
		</AuthLayoutComponent>
	);
}
