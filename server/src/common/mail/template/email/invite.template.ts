import { button, paragraph } from './partial/blocks.js';
import { mailColours, mailFont } from './partial/styles.js';

const row = (label: string, value: string, extraStyle = '') =>
	`<tr><td class="cred-label" style="padding:14px 18px 2px 18px;font-family:${mailFont};font-size:14px;line-height:1.4;color:${mailColours.mute};">${label}</td><td class="cred-value" align="right" style="padding:14px 18px;font-family:${mailFont};font-weight:600;color:${mailColours.panelInk};word-wrap:break-word;${extraStyle}">${value}</td></tr>`;

const steps = [
	'Sign in with the details above.',
	'Check your profile and accept how we work.',
	'Choose your own password. The temporary one stops working.',
]
	.map(
		(text, index) =>
			`<tr><td width="26" valign="top" style="padding:0 14px 12px 0;"><span style="display:inline-block;width:26px;height:26px;border-radius:999px;background-color:#fdf0de;font-family:${mailFont};font-size:13px;font-weight:600;line-height:26px;text-align:center;color:${mailColours.ink};">${index + 1}</span></td><td valign="top" style="padding:2px 0 12px 0;font-family:${mailFont};font-size:15px;line-height:1.5;color:${mailColours.body};">${text}</td></tr>`,
	)
	.join('');

/** An invited person's welcome: the email to sign in with and the temporary password, then what happens next. */
export const InviteMailTemplate = [
	paragraph(
		'Hi {{ user.firstName }}, your account is ready. Sign in with your work email and the temporary password below. You will choose your own right after.',
	),
	`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${mailColours.panel}" style="margin:0 0 26px 0;background-color:${mailColours.panel};border-radius:18px;">
${row('Sign in with', '{{ user.email }}', 'font-size:16px;')}
<tr><td colspan="2" height="1" style="height:1px;line-height:1px;font-size:0;background-color:#d3e3f8;">&nbsp;</td></tr>
${row('Temporary password', '{{ code }}', 'font-size:24px;letter-spacing:3px;')}
</table>`,
	`<p style="margin:0 0 12px 0;font-family:${mailFont};font-size:14px;font-weight:600;line-height:1.4;color:${mailColours.ink};">What happens next</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0;">${steps}</table>`,
	button('Sign in to Exquis Hub'),
].join('\n');
