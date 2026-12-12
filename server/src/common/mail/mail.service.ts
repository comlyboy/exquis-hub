import { Global, Injectable } from '@nestjs/common';

import { appUrl } from '../../configuration/index.js';
import { mailRegion, mailSender } from '../../constant/index.js';
import { type IUser } from '../../core/users/entities/user.interface.js';
import { compileHtmlWithHandlebars } from '../../utils/handlebars.js';
import { initCustomLogger } from '../../utils/logger.js';
import { initSesClientWrapper } from '../../utils/ses.js';
import { InviteMailTemplate } from './template/email/invite.template.js';
import { BasePartialTemplate } from './template/email/partial/base.template.js';
import { ButtonPartialTemplate } from './template/email/partial/button.template.js';
import { CodeBlockPartialTemplate } from './template/email/partial/code-block.template.js';
import { CredentialRowPartialTemplate } from './template/email/partial/credential-row.template.js';
import { ParagraphPartialTemplate } from './template/email/partial/paragraph.template.js';
import { StepPartialTemplate } from './template/email/partial/step.template.js';
import { PasswordResetMailTemplate } from './template/email/password-reset.template.js';
import { VerifyEmailMailTemplate } from './template/email/verify-email.template.js';
import { WelcomeMailTemplate } from './template/email/welcome.template.js';

/** The pieces the emails share. Each is a file in `template/email/partial`; the name is how an email calls it. */
const sharedPartials = {
	paragraph: ParagraphPartialTemplate,
	codeBlock: CodeBlockPartialTemplate,
	button: ButtonPartialTemplate,
	credentialRow: CredentialRowPartialTemplate,
	step: StepPartialTemplate,
};

/** Each email's chip, in a colour of the logo and its lightened tint. */
const chipColours = {
	blue: { colour: '#0080ff', tint: '#e0efff' },
	teal: { colour: '#00c0ab', tint: '#dff6f3' },
	pink: { colour: '#f73366', tint: '#fde6ec' },
	orange: { colour: '#f08d1e', tint: '#fdf0de' },
};

/** What one email says, apart from who it is for. */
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

/**
 * App email through SES, built from the templates in `./template/email`: a shared layout, shared partials (button, code box, paragraph...)
 * and one template for each email. Each has an .html beside its .ts; keep the two in step. A failed send is logged, never thrown: the person has already been created or asked for the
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
			chipColour: chipColours.teal.colour,
			chipTint: chipColours.teal.tint,
			mailHeading: 'Confirm your email address',
			note: 'Did not sign up? You can ignore this email and nothing will be created. Never share this code: Exquis Hub will not ask you for it.',
			ctaUrl: `${appUrl}/verify-email?email=${encodeURIComponent(user.email)}`,
			htmlString: VerifyEmailMailTemplate,
		});
	}

	/** Sent once an owner's email is confirmed: what to do next. */
	async sendWelcomeMail(user: IUser) {
		await this.send(user, '', {
			subject: 'Welcome to Exquis Hub',
			mailTitle: 'Welcome to Exquis Hub',
			chipLabel: 'You are verified',
			chipColour: chipColours.blue.colour,
			chipTint: chipColours.blue.tint,
			mailHeading: `Welcome aboard, ${firstNameOf(user)}`,
			note: 'Did not sign up for Exquis Hub? Ignore this email, or tell the person who runs your company.',
			ctaUrl: `${appUrl}/login`,
			htmlString: WelcomeMailTemplate,
		});
	}

	async sendPasswordResetMail(user: IUser, code: string) {
		await this.send(user, code, {
			subject: 'Your Exquis Hub password reset code',
			mailTitle: 'Reset your password',
			chipLabel: 'Password reset',
			chipColour: chipColours.pink.colour,
			chipTint: chipColours.pink.tint,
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
			chipColour: chipColours.orange.colour,
			chipTint: chipColours.orange.tint,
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
			partials: sharedPartials,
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
