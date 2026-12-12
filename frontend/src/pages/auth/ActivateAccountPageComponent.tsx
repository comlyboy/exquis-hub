import { useState } from 'react';
import { useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import {
	activateAccountSchema,
	type ActivateAccountValues,
} from '@/schemas/auth.schema';
import { useAuthStore, useCurrentUser } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

const stepTitles = ['Your profile', 'How we work', 'Your password'];
const lastStepIndex = stepTitles.length - 1;

/** What everyone agrees to before using the hub. */
const rules = [
	'Your account is personal. Never share your password, and change it if you think someone else knows it.',
	'Use the hub for your work here only. Do not look up, change or delete records you have no reason to touch.',
	'Keep tickets, requests and claims accurate and raised when things happen. Report a mistake rather than hide it.',
	'Company and colleague information is confidential. Do not copy, export or share it outside the company.',
	'Sign out on devices you do not own, and report a lost device or anything suspicious straight away.',
	'Your activity in the hub is recorded. Misuse can lead to your access being suspended or removed.',
];

/**
 * The first screen for someone invited: they signed in with the temporary password from their invitation, and must
 * check their details, accept the rules and choose their own password before anything else opens.
 */
export function ActivateAccountPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const activateAccount = useAuthStore((state) => state.activateAccount);
	const signOut = useAuthStore((state) => state.signOut);
	const [stepIndex, setStepIndex] = useState(0);
	const [hasAcceptedRules, setHasAcceptedRules] = useState(false);
	const { control, handleSubmit, formState } =
		initUseForm<ActivateAccountValues>({
			formSchema: activateAccountSchema,
			defaultValues: { password: '', confirmPassword: '' },
		});

	const details = [
		{ label: 'Name', value: currentUser.name },
		{ label: 'Email', value: currentUser.email },
		{ label: 'Department', value: currentUser.department },
		{ label: 'Job title', value: currentUser.jobTitle },
	];

	return (
		<AuthLayoutComponent
			title={`Welcome, ${currentUser.firstName}`}
			subtitle={`Step ${stepIndex + 1} of ${stepTitles.length}. ${stepTitles[stepIndex]}.`}
			footer="You signed in with a temporary password. Choose your own to continue."
		>
			{stepIndex === 0 && (
				<>
					<dl className="divide-y divide-rule rounded-2xl border border-rule">
						{details.map((detail) => (
							<div
								key={detail.label}
								className="flex items-baseline justify-between gap-4 px-5 py-3"
							>
								<dt className="text-mute">{detail.label}</dt>
								<dd className="min-w-0 truncate font-medium">{detail.value}</dd>
							</div>
						))}
					</dl>
					<p className="mt-3 text-[13px] text-mute">
						Something wrong? Tell the person who invited you after you finish.
					</p>
				</>
			)}

			{stepIndex === 1 && (
				<>
					<ul className="list-disc space-y-3 pl-5">
						{rules.map((rule) => (
							<li key={rule}>{rule}</li>
						))}
					</ul>
					<label className="mt-6 flex cursor-pointer items-start gap-3 font-medium">
						<input
							type="checkbox"
							checked={hasAcceptedRules}
							onChange={(event) => setHasAcceptedRules(event.target.checked)}
							className="mt-1 size-4 shrink-0 cursor-pointer accent-accent"
						/>
						I have read these and agree to follow them.
					</label>
				</>
			)}

			{stepIndex === lastStepIndex && (
				<form
					noValidate
					onSubmit={handleSubmit(async ({ password }) => {
						if (await activateAccount(password)) {
							void navigate('/', { replace: true });
						}
					})}
				>
					<FormTextInputComponent
						control={control}
						name="password"
						label="New password"
						type="password"
						autoComplete="new-password"
					/>
					<FormTextInputComponent
						control={control}
						name="confirmPassword"
						label="Confirm new password"
						type="password"
						autoComplete="new-password"
					/>
					<SubmitButtonComponent
						textContent={formState.isSubmitting ? 'Saving' : 'Finish'}
						isDisabled={!formState.isValid || formState.isSubmitting}
					/>
				</form>
			)}

			<div className="mt-6 flex items-center justify-between gap-3">
				{stepIndex > 0 ? (
					<ButtonComponent
						size="compact"
						onClick={() => setStepIndex(stepIndex - 1)}
					>
						Back
					</ButtonComponent>
				) : (
					<ButtonComponent
						size="compact"
						variant="link"
						onClick={() => {
							void signOut().then(() => navigate('/login'));
						}}
					>
						Sign out
					</ButtonComponent>
				)}
				{stepIndex < lastStepIndex && (
					<ButtonComponent
						variant="primary"
						size="compact"
						disabled={stepIndex === 1 && !hasAcceptedRules}
						onClick={() => setStepIndex(stepIndex + 1)}
					>
						Continue
					</ButtonComponent>
				)}
			</div>
		</AuthLayoutComponent>
	);
}
