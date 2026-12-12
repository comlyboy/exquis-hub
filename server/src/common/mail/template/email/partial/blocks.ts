import { mailColours, mailFont, paragraphStyle } from './styles.js';

/** A paragraph of body text. `text` may hold Handlebars fields, which are escaped when the email is built. */
export const paragraph = (text: string) =>
	`<p style="${paragraphStyle}">${text}</p>`;

/** The big letter-spaced code in its pale panel, with a line under it. The code is read from `fieldName`. */
export const codeBlock = (
	fieldName: string,
	caption: string,
) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;"><tr>
<td align="center" bgcolor="${mailColours.panel}" style="background-color:${mailColours.panel};border-radius:18px;padding:26px 16px;">
<div class="code" style="font-family:${mailFont};font-size:44px;font-weight:600;letter-spacing:12px;text-indent:12px;line-height:1;color:${mailColours.panelInk};">{{ ${fieldName} }}</div>
<div style="margin-top:14px;font-family:${mailFont};font-size:14px;line-height:1.4;color:${mailColours.mute};">${caption}</div>
</td></tr></table>`;

/** The call to action: a pill button to `ctaUrl`, which the server builds from encoded parts, so it is not escaped again. */
export const button = (
	label: string,
) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;"><tr>
<td bgcolor="${mailColours.button}" style="background-color:${mailColours.button};border-radius:999px;">
<a href="{{{ ctaUrl }}}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:15px 30px;font-family:${mailFont};font-size:16px;font-weight:600;line-height:1;color:#ffffff;text-decoration:none;border-radius:999px;">${label}</a>
</td></tr></table>`;
