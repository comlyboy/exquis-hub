import { z } from 'zod';

const email = z.email('Enter a valid email address');

export const loginSchema = z.object({
	email,
	password: z.string().min(1, 'Enter your password'),
});

export const forgotPasswordSchema = z.object({ email });

export type LoginValues = z.infer<typeof loginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
