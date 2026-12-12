import { Global, Injectable } from '@nestjs/common';

import { appUrl } from '../../configuration/index.js';
import { mailRegion, mailSender } from '../../constant/index.js';
import { type IUser } from '../../core/users/entities/user.interface.js';
import { compileHtmlWithHandlebars } from '../../utils/handlebars.js';
import { initCustomLogger } from '../../utils/logger.js';
import { initSesClientWrapper } from '../../utils/ses.js';
import { InviteMailTemplate } from './template/email/invite.template.js';
import { BasePartialTemplate } from './template/email/partial/base.template.js';
import { logoColours } from './template/email/partial/styles.js';
import { PasswordResetMailTemplate } from './template/email/password-reset.template.js';
import { VerifyEmailMailTemplate } from './template/email/verify-email.template.js';

/** What one email says, apart from who it is for. The tint is the chip's colour, lightened. */
interface IMailContent {
	subject: string;
	mailTitle: string;
	chipLabel: string;
	chipColour: string;
	chipTint: string;
	mailHeading: string;
	note: string;
	ctaUrl: string;
	htmlString: string;
}

const [, orange, pink, , teal] = logoColours;

/**
 * App email through SES, built from the templates in `./template/email` (a shared layout plus one template for each
 * email, as in Workinance). A failed send is logged, never thrown: the person has already been created or asked for the
 * code, and "I forgot my password" or a new verification code gets them another.
 */
@Global()
@Injectable()
export class MailService {
	private readonly logger = initCustomLogger(MailService.name);
	private readonly sesInstance = initSesClientWrapper({
		sourceEmail: mailSender,
		config: { region: mailRegion },
	});

	async sendVerificationMail(user: IUser, code: string) {
		await this.send(user, code, {
			subject: 'Verify your Exquis Hub email',
			mailTitle: 'Verify your email',
			chipLabel: 'Verify your email',
			chipColour: teal,
			chipTint: '#dff6f3',
			mailHeading: 'Confirm your email address',
			note: 'Did not sign up? You can ignore this email and nothing will be created. Never share this code: Exquis Hub will not ask you for it.',
			ctaUrl: `${appUrl}/verify-email?email=${encodeURIComponent(user.email)}`,
			htmlString: VerifyEmailMailTemplate,
		});
	}

	async sendPasswordResetMail(user: IUser, code: string) {
		await this.send(user, code, {
			subject: 'Your Exquis Hub password reset code',
			mailTitle: 'Reset your password',
			chipLabel: 'Password reset',
			chipColour: pink,
			chipTint: '#fde6ec',
			mailHeading: 'Reset your password',
			note: 'Did not ask for this? Your password has not changed, so you can ignore this email. Never share this code: Exquis Hub will not ask you for it.',
			ctaUrl: `${appUrl}/forgot-password`,
			htmlString: PasswordResetMailTemplate,
		});
	}

	async sendInviteMail(user: IUser, temporaryPassword: string) {
		await this.send(user, temporaryPassword, {
			subject: 'You are invited to Exquis Hub',
			mailTitle: 'You are invited',
			chipLabel: 'You are invited',
			chipColour: orange,
			chipTint: '#fdf0de',
			mailHeading: `Welcome to Exquis Hub, ${firstNameOf(user)}`,
			note: 'Was this not meant for you? Ignore this email and the account stays unused. Never share your password with anyone.',
			ctaUrl: `${appUrl}/login`,
			htmlString: InviteMailTemplate,
		});
	}

	/** The finished HTML, without sending it. Kept public so tests and a preview script can read the result. */
	buildHtml(user: IUser, code: string, content: IMailContent) {
		const { htmlString, ...fields } = content;
		return compileHtmlWithHandlebars({
			layout: BasePartialTemplate,
			content: htmlString,
			data: {
				...fields,
				user: { ...user, firstName: firstNameOf(user) },
				code,
			},
		});
	}

	private async send(user: IUser, code: string, content: IMailContent) {
		try {
			await this.sesInstance.sendEmail({
				receivers: [user.email],
				subject: content.subject,
				message: {
					content: this.buildHtml(user, code, content),
					type: 'html',
				},
			});
		} catch (error) {
			this.logger.error(
				`"${content.subject}" could not be sent to ${user.email}: ${error instanceof Error ? error.message : String(error)}`,
			);
		}
	}
}

function firstNameOf(user: IUser) {
	return user.name.split(' ')[0] ?? user.name;
}
