import { useState } from 'react';
import { useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormPinInputComponent } from '@/components/forms/FormPinInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	verifyEmailSchema,
	type VerifyEmailValues,
} from '@/schemas/auth.schema';
import { useAuthStore, useCurrentUser } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

/** A new code can be asked for this often. */
const RESEND_COOLDOWN_MS = 30_000;

/**
 * The signed-in owner enters the 6 digit code emailed to them. Everything else is closed to them until they do (the
 * route guards send them here), as in Workinance.
 */
export function VerifyEmailPageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const verifyEmail = useAuthStore((state) => state.verifyEmail);
	const resendVerification = useAuthStore((state) => state.resendVerification);
	const signOut = useAuthStore((state) => state.signOut);
	const [isResendBusy, setIsResendBusy] = useState(false);
	const [isResendDisabled, setIsResendDisabled] = useState(false);
	const { control, handleSubmit, formState } = initUseForm<VerifyEmailValues>({
		formSchema: verifyEmailSchema,
		defaultValues: { verificationCode: '' },
	});

	const handleResend = async () => {
		if (isResendDisabled || isResendBusy) return;
		setIsResendBusy(true);
		const isSent = await resendVerification();
		setIsResendBusy(false);
		if (isSent) {
			setIsResendDisabled(true);
			setTimeout(() => setIsResendDisabled(false), RESEND_COOLDOWN_MS);
		}
	};

	return (
		<AuthLayoutComponent
			title="Verify your email"
			subtitle={`Enter the 6 digit code we sent to ${currentUser.email}. It works for 15 minutes.`}
			footer="One more step, then your business is ready."
		>
			<form
				noValidate
				onSubmit={handleSubmit(async ({ verificationCode }) => {
					if (await verifyEmail(verificationCode)) {
						void navigate('/', { replace: true });
					}
				})}
			>
				<FormPinInputComponent
					control={control}
					name="verificationCode"
					label="Verification code"
					actionText={
						isResendBusy
							? 'Sending'
							: isResendDisabled
								? 'Code sent'
								: 'Resend code'
					}
					onAction={handleResend}
				/>
				<SubmitButtonComponent
					textContent={formState.isSubmitting ? 'Verifying' : 'Verify'}
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
			<p className="mt-5 text-center text-mute">
				Wrong account?{' '}
				<button
					type="button"
					onClick={() => {
						void signOut().then(() => navigate('/login', { replace: true }));
					}}
					className="cursor-pointer font-semibold text-link hover:underline"
				>
					Log out
				</button>
			</p>
		</AuthLayoutComponent>
	);
}
