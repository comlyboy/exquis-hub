import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';

import { ApiError } from '@/api/api-client';
import { authApi } from '@/api/auth.api';
import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormPinInputComponent } from '@/components/forms/FormPinInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import {
	verifyEmailSchema,
	type VerifyEmailValues,
} from '@/schemas/auth.schema';
import { useAlertStore } from '@/store/alert.store';
import { useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

/** A new code can be asked for this often. */
const RESEND_COOLDOWN_MS = 30_000;

/** The owner enters the 6 digit code emailed to them, which activates the account and signs them in. */
export function VerifyEmailPageComponent() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const email = searchParams.get('email') ?? '';
	const verifyEmail = useAuthStore((state) => state.verifyEmail);
	const [errorMessage, setErrorMessage] = useState('');
	const [isResendBusy, setIsResendBusy] = useState(false);
	const [isResendDisabled, setIsResendDisabled] = useState(false);
	const { control, handleSubmit, formState } = initUseForm<VerifyEmailValues>({
		formSchema: verifyEmailSchema,
		defaultValues: { verificationCode: '' },
	});

	// Without an email there is nothing to verify: start from the beginning.
	if (!email) return <Navigate to="/register" replace />;

	const handleResend = async () => {
		if (isResendDisabled || isResendBusy) return;
		setIsResendBusy(true);
		try {
			await authApi.resendVerification(email);
			useAlertStore.getState().showSuccess('A new code is on its way');
			setIsResendDisabled(true);
			setTimeout(() => setIsResendDisabled(false), RESEND_COOLDOWN_MS);
		} catch (error) {
			setErrorMessage(
				error instanceof ApiError ? error.message : 'Could not send a code.',
			);
		} finally {
			setIsResendBusy(false);
		}
	};

	return (
		<AuthLayoutComponent
			title="Verify your email"
			subtitle={`Enter the 6 digit code we sent to ${email}. It works for 15 minutes.`}
			footer="Only the company owner sets up the hub. Everyone else joins by invitation."
		>
			<form
				noValidate
				onSubmit={handleSubmit(async ({ verificationCode }) => {
					setErrorMessage('');
					try {
						await verifyEmail(email, verificationCode);
						void navigate('/', { replace: true });
					} catch (error) {
						setErrorMessage(
							error instanceof ApiError ? error.message : 'Could not verify.',
						);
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
				{errorMessage && (
					<p role="alert" className="mb-3 px-2 text-sm text-danger">
						{errorMessage}
					</p>
				)}
				<SubmitButtonComponent
					textContent={formState.isSubmitting ? 'Verifying' : 'Verify'}
					isDisabled={!formState.isValid || formState.isSubmitting}
				/>
			</form>
			<p className="mt-5 text-center font-semibold">
				<Link to="/register" className="text-link hover:underline">
					Wrong email? Start again
				</Link>
			</p>
		</AuthLayoutComponent>
	);
}
