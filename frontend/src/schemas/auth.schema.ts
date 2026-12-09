import { z } from 'zod';

const email = z.email('Enter a valid email address');

/** At least 10 characters with a letter and a number. The server applies the same rule. */
const newPassword = z
	.string()
	.regex(
		/^(?=.*[A-Za-z])(?=.*\d).{10,}$/,
		'Use at least 10 characters, with a letter and a number.',
	);

export const loginSchema = z.object({
	email,
	password: z.string().min(1, 'Enter your password'),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
	.object({
		verificationCode: z
			.string()
			.regex(/^\d{6}$/, 'Enter the 6 digit code from the email'),
		password: newPassword,
		confirmPassword: z.string(),
	})
	.refine((values) => values.password === values.confirmPassword, {
		path: ['confirmPassword'],
		message: 'The passwords do not match',
	});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1, 'Enter your current password'),
		newPassword,
		confirmPassword: z.string(),
	})
	.refine((values) => values.newPassword === values.confirmPassword, {
		path: ['confirmPassword'],
		message: 'The passwords do not match',
	});

export type LoginValues = z.infer<typeof loginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
