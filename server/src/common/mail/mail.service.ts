import { Global, Injectable } from '@nestjs/common';

import { isDeployed } from '../../configuration/index.js';
import { isMailEnabled, mailSender } from '../../constant/index.js';
import { type IUser } from '../../core/users/entities/user.interface.js';
import { initCustomLogger } from '../../utils/logger.js';
import { initSesClientWrapper } from '../../utils/ses.js';

const escapeHtml = (text: string) =>
	text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/**
 * App email through SES, once `isMailEnabled` is on. While it is off nothing is sent: a developer machine prints the
 * code in the server log, and a deployed stage logs that mail was not sent, without the code.
 */
@Global()
@Injectable()
export class MailService {
	private readonly logger = initCustomLogger(MailService.name);
	private readonly sesInstance = isMailEnabled
		? initSesClientWrapper({ sourceEmail: mailSender })
		: null;

	async sendPasswordResetMail(user: IUser, code: string) {
		await this.send({
			user,
			code,
			subject: 'Your Exquis Hub password reset code',
			heading: 'Reset your password',
			lead: 'Use this code to choose a new password. It works for 15 minutes.',
		});
	}

	async sendVerificationMail(user: IUser, code: string) {
		await this.send({
			user,
			code,
			subject: 'Verify your Exquis Hub email',
			heading: 'Verify your email',
			lead: 'Enter this code to finish setting up your business workspace. It works for 15 minutes.',
		});
	}

	async sendInviteMail(user: IUser, temporaryPassword: string) {
		await this.send({
			user,
			code: temporaryPassword,
			subject: 'You are invited to Exquis Hub',
			heading: 'Welcome to Exquis Hub',
			lead: 'Your account is ready. Sign in with your email and this temporary password. You will then choose your own password.',
		});
	}

	private async send({
		user,
		code,
		subject,
		heading,
		lead,
	}: {
		user: IUser;
		code: string;
		subject: string;
		heading: string;
		lead: string;
	}) {
		if (!this.sesInstance) {
			if (isDeployed) {
				this.logger.error(`Mail is switched off: "${subject}" not sent.`);
			} else {
				this.logger.log(
					`[mail not sent, local] ${subject} for ${user.email}: ${code}`,
				);
			}
			return;
		}
		const html = `<div style="font-family:sans-serif;max-width:480px;margin:auto"><h2>${escapeHtml(heading)}</h2><p>Hi ${escapeHtml(user.name.split(' ')[0] ?? user.name)},</p><p>${escapeHtml(lead)}</p><p style="font-size:32px;letter-spacing:6px;font-weight:600">${escapeHtml(code)}</p><p style="color:#666">If you did not expect this, ignore this email.</p></div>`;
		await this.sesInstance.sendEmail({
			receivers: [user.email],
			subject,
			message: { content: html, type: 'html' },
		});
	}
}
