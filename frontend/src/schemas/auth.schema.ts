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

/** Step 1 of the register page: who the owner is. */
export const registerPersonalSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Enter your full name')
		.max(100, 'Keep it under 100 characters'),
	email,
	password: newPassword,
});

/** Step 2 of the register page: the business. */
export const registerBusinessSchema = z.object({
	businessName: z
		.string()
		.trim()
		.min(2, 'Enter your business name')
		.max(100, 'Keep it under 100 characters'),
	address: z.string().trim().max(200, 'Keep it under 200 characters'),
});

export const registerSchema = registerPersonalSchema.extend(
	registerBusinessSchema.shape,
);

export const verifyEmailSchema = z.object({
	verificationCode: z
		.string()
		.regex(/^\d{6}$/, 'Enter the 6 digit code from the email'),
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

export const activateAccountSchema = z
	.object({ password: newPassword, confirmPassword: z.string() })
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

export type RegisterValues = z.infer<typeof registerSchema>;
export type RegisterBusinessValues = z.infer<typeof registerBusinessSchema>;
export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ActivateAccountValues = z.infer<typeof activateAccountSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
