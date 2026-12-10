import { Global, Injectable } from '@nestjs/common';

import { initSesClientWrapper } from '@incloodsolutions/node-toolkit/aws-sdk/ses';

import { EnvironmentVariables, isDeployed } from '../../configuration/index.js';
import { type IUser } from '../../core/users/entities/user.interface.js';
import { initCustomLogger } from '../../utils/logger.js';

const escapeHtml = (text: string) =>
	text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/**
 * App email through SES. Without `MAIL_SENDER` nothing can be sent: a developer machine prints the code in
 * the server log instead, and a deployed stage logs that mail is not set up (never the code).
 */
@Global()
@Injectable()
export class MailService {
	private readonly logger = initCustomLogger(MailService.name);
	private readonly sesInstance = EnvironmentVariables.MAIL_SENDER
		? initSesClientWrapper({ sourceEmail: EnvironmentVariables.MAIL_SENDER })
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
			lead: 'Enter this code to finish setting up your company workspace. It works for 15 minutes.',
		});
	}

	async sendInviteMail(user: IUser, code: string) {
		await this.send({
			user,
			code,
			subject: 'You are invited to Exquis Hub',
			heading: 'Welcome to Exquis Hub',
			lead: 'Your account is ready. On the sign in page choose "Forgot password" and use this code to set your password. It works for 15 minutes.',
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
				this.logger.error(
					`Mail is not set up (MAIL_SENDER): "${subject}" not sent.`,
				);
			} else {
				this.logger.log(
					`[mail not sent, no MAIL_SENDER] ${subject} for ${user.email}: code ${code}`,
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
