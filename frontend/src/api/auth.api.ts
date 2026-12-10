import { apiRequest, type IApiUser } from '@/api/api-client';

export interface ISignInAnswer {
	token: string;
	refreshToken: string;
	user: IApiUser;
}

export const authApi = {
	signIn: (email: string, password: string) =>
		apiRequest<ISignInAnswer>('/auth/login', {
			method: 'POST',
			body: { email, password },
			isPublic: true,
		}),
	register: (values: {
		name: string;
		email: string;
		password: string;
		businessName: string;
	}) =>
		apiRequest<{ email: string }>('/auth/register', {
			method: 'POST',
			body: values,
			isPublic: true,
		}),
	verifyEmail: (email: string, verificationCode: string) =>
		apiRequest<ISignInAnswer>('/auth/verify-email', {
			method: 'POST',
			body: { email, verificationCode },
			isPublic: true,
		}),
	resendVerification: (email: string) =>
		apiRequest('/auth/resend-verification', {
			method: 'POST',
			body: { email },
			isPublic: true,
		}),
	signOut: (refreshToken: string) =>
		apiRequest('/auth/logout', {
			method: 'POST',
			body: { refreshToken },
			isPublic: true,
		}),
	forgotPassword: (email: string) =>
		apiRequest('/auth/forgot-password', {
			method: 'POST',
			body: { email },
			isPublic: true,
		}),
	resetPassword: (values: {
		email: string;
		verificationCode: string;
		password: string;
	}) =>
		apiRequest('/auth/reset-password', {
			method: 'POST',
			body: values,
			isPublic: true,
		}),
	changePassword: (currentPassword: string, newPassword: string) =>
		apiRequest<{ token: string; refreshToken: string }>('/auth/password', {
			method: 'PATCH',
			body: { currentPassword, newPassword },
		}),
	me: () => apiRequest<{ user: IApiUser }>('/users/me'),
};
