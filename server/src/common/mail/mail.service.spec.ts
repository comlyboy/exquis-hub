import { type IUser } from '../../core/users/entities/user.interface.js';
import { MailService } from './mail.service.js';

const user = {
	email: 'femi@example.com',
	name: 'Femi <b>Ade</b>',
} as IUser;

/** Captures what would go to SES instead of sending it. */
function captureSend() {
	const service = new MailService();
	const sent: { receivers: string[]; subject: string; html: string }[] = [];
	(service as unknown as { sesInstance: unknown }).sesInstance = {
		sendEmail: async ({
			receivers,
			subject,
			message,
		}: {
			receivers: string[];
			subject: string;
			message: { content: string };
		}) => {
			sent.push({ receivers, subject, html: message.content });
		},
	};
	return { service, sent };
}

describe('MailService', () => {
	it('sends the verification code to the person, with a link to the verify page', async () => {
		const { service, sent } = captureSend();
		await service.sendVerificationMail(user, '482913');
		expect(sent[0]?.receivers).toEqual(['femi@example.com']);
		expect(sent[0]?.html).toContain('482913');
		expect(sent[0]?.html).toContain('/verify-email?email=femi%40example.com');
		expect(sent[0]?.html).not.toContain('{{');
	});

	it('welcomes an owner once their email is confirmed, with the next steps and a link to sign in', async () => {
		const { service, sent } = captureSend();
		await service.sendWelcomeMail(user);
		expect(sent[0]?.receivers).toEqual(['femi@example.com']);
		expect(sent[0]?.subject).toBe('Welcome to Exquis Hub');
		expect(sent[0]?.html).toContain('Create your business');
		expect(sent[0]?.html).toContain('/login');
		expect(sent[0]?.html).not.toContain('{{');
	});

	it('sends the reset code with a link to forgot password', async () => {
		const { service, sent } = captureSend();
		await service.sendPasswordResetMail(user, '207584');
		expect(sent[0]?.subject).toBe('Your Exquis Hub password reset code');
		expect(sent[0]?.html).toContain('207584');
		expect(sent[0]?.html).toContain('/forgot-password');
		expect(sent[0]?.html).not.toContain('{{');
	});

	it('sends the invite with the email to sign in with and the temporary password', async () => {
		const { service, sent } = captureSend();
		await service.sendInviteMail(user, '02551810');
		expect(sent[0]?.html).toContain('02551810');
		expect(sent[0]?.html).toContain('femi@example.com');
		expect(sent[0]?.html).toContain('/login');
		expect(sent[0]?.html).not.toContain('{{');
	});

	it('shows a name containing markup as text', async () => {
		const { service, sent } = captureSend();
		await service.sendInviteMail(user, '02551810');
		expect(sent[0]?.html).not.toContain('<b>Ade</b>');
	});

	it('does not throw when SES refuses the send', async () => {
		const service = new MailService();
		(service as unknown as { sesInstance: unknown }).sesInstance = {
			sendEmail: async () => {
				throw new Error('not verified');
			},
		};
		await expect(
			service.sendPasswordResetMail(user, '207584'),
		).resolves.toBeUndefined();
	});
});
