import { logoColours, mailColours, mailFont } from './styles.js';

const strip = logoColours
	.map(
		(colour) =>
			`<td height="6" bgcolor="${colour}" style="height:6px;line-height:6px;font-size:0;background-color:${colour};">&nbsp;</td>`,
	)
	.join('');

/** The letters of the wordmark, each in its logo colour, until the logo image is hosted. */
const wordmark = [
	['e', '#0080ff'],
	['x', '#595acd'],
	['q', '#f73366'],
	['u', '#29bdeb'],
	['i', '#f08d1e'],
	['s', '#00c0ab'],
]
	.map(([letter, colour]) => `<span style="color:${colour};">${letter}</span>`)
	.join('');

/**
 * The layout every email is placed in; the email's own content goes where `{{> main }}` is. Tables and inline styles,
 * because email clients do not run modern CSS. Data: `mailTitle`, `chipLabel`, `chipColour`, `chipTint`, `mailHeading`
 * and `note`.
 */
export const BasePartialTemplate = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>{{ mailTitle }}</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap" rel="stylesheet" />
<style type="text/css">
body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table,td{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
a{text-decoration:none;}
@media only screen and (max-width:620px){
.pad{padding:28px 22px 32px 22px !important;}
.heading{font-size:26px !important;}
.code{font-size:34px !important;letter-spacing:8px !important;}
.cred-label,.cred-value{display:block !important;width:100% !important;box-sizing:border-box;text-align:left !important;}
.cred-label{padding-bottom:0 !important;}
.cred-value{padding-top:2px !important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${mailColours.page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${mailColours.page}" style="background-color:${mailColours.page};">
<tr><td align="center" style="padding:36px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;border-collapse:separate;">
<tr><td style="background-color:#ffffff;border:1px solid ${mailColours.rule};border-radius:24px;overflow:hidden;font-family:${mailFont};color:${mailColours.ink};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${strip}</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:32px 44px 36px 44px;">
<p style="margin:0 0 28px 0;font-family:${mailFont};font-size:30px;font-weight:600;letter-spacing:-0.04em;line-height:1;">${wordmark}<span style="display:inline-block;margin-left:8px;padding:3px 11px 5px 11px;border-radius:999px;background-color:#f08d1e;color:#1a1a1a;font-size:17px;font-weight:500;letter-spacing:0;vertical-align:3px;">hub</span></p>
<p style="margin:0 0 18px 0;"><span style="display:inline-block;padding:6px 14px 6px 12px;border-radius:999px;background-color:{{ chipTint }};font-family:${mailFont};font-size:13px;font-weight:600;line-height:1.2;color:${mailColours.ink};"><span style="color:{{ chipColour }};">&#9679;</span>&nbsp; {{ chipLabel }}</span></p>
<h1 class="heading" style="margin:0 0 18px 0;font-family:${mailFont};font-size:30px;font-weight:600;letter-spacing:-0.02em;line-height:1.15;color:${mailColours.ink};">{{ mailHeading }}</h1>
{{> main }}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" style="height:1px;line-height:1px;font-size:0;background-color:${mailColours.rule};">&nbsp;</td></tr></table>
<p style="margin:18px 0 0 0;font-family:${mailFont};font-size:14px;line-height:1.55;color:${mailColours.mute};">{{ note }}</p>
</td></tr></table>
</td></tr>
<tr><td align="center" style="padding:24px 16px 0 16px;font-family:${mailFont};font-size:13px;line-height:1.6;color:${mailColours.mute};">
<p style="margin:0 0 4px 0;font-weight:600;color:${mailColours.body};">Exquis Hub</p>
<p style="margin:0;">Your whole company, beautifully in order.<br />You got this because of an action on your Exquis Hub account. Replies to this address are not read.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
