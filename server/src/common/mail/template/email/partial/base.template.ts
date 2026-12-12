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
		body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
		table, td { border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
		a { text-decoration: none; }
		@media only screen and (max-width: 620px) {
			.pad { padding: 28px 22px 32px 22px !important; }
			.heading { font-size: 26px !important; }
			.code { font-size: 34px !important; letter-spacing: 8px !important; }
			.cred-label, .cred-value { display: block !important; width: 100% !important; box-sizing: border-box; text-align: left !important; }
			.cred-label { padding-bottom: 0 !important; }
			.cred-value { padding-top: 2px !important; }
		}
	</style>
</head>

<body style="margin: 0; padding: 0; background-color: #eef2f8;">
	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef2f8" style="background-color: #eef2f8;">
		<tr>
			<td align="center" style="padding: 36px 16px;">
				<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; border-collapse: separate;">
					<tr>
						<td style="background-color: #ffffff; border: 1px solid #e4e6ec; border-radius: 24px; overflow: hidden; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; color: #111112;">
							<!-- The six logo colours, along the top of every email. -->
							<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
								<tr>
									<td height="6" bgcolor="#29bdeb" style="height: 6px; line-height: 6px; font-size: 0; background-color: #29bdeb;">&nbsp;</td>
									<td height="6" bgcolor="#f08d1e" style="height: 6px; line-height: 6px; font-size: 0; background-color: #f08d1e;">&nbsp;</td>
									<td height="6" bgcolor="#f73366" style="height: 6px; line-height: 6px; font-size: 0; background-color: #f73366;">&nbsp;</td>
									<td height="6" bgcolor="#0080ff" style="height: 6px; line-height: 6px; font-size: 0; background-color: #0080ff;">&nbsp;</td>
									<td height="6" bgcolor="#00c0ab" style="height: 6px; line-height: 6px; font-size: 0; background-color: #00c0ab;">&nbsp;</td>
									<td height="6" bgcolor="#595acd" style="height: 6px; line-height: 6px; font-size: 0; background-color: #595acd;">&nbsp;</td>
								</tr>
							</table>
							<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
								<tr>
									<td class="pad" style="padding: 32px 44px 36px 44px;">
										<!-- The wordmark as text, each letter in its logo colour, until the logo image is hosted. -->
										<p style="margin: 0 0 28px 0; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 30px; font-weight: 600; letter-spacing: -0.04em; line-height: 1;"><span style="color: #0080ff;">e</span><span style="color: #595acd;">x</span><span style="color: #f73366;">q</span><span style="color: #29bdeb;">u</span><span style="color: #f08d1e;">i</span><span style="color: #00c0ab;">s</span><span style="display: inline-block; margin-left: 8px; padding: 3px 11px 5px 11px; border-radius: 999px; background-color: #f08d1e; color: #1a1a1a; font-size: 17px; font-weight: 500; letter-spacing: 0; vertical-align: 3px;">hub</span></p>
										<p style="margin: 0 0 18px 0;"><span style="display: inline-block; padding: 6px 14px 6px 12px; border-radius: 999px; background-color: {{ chipTint }}; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 13px; font-weight: 600; line-height: 1.2; color: #111112;"><span style="color: {{ chipColour }};">&#9679;</span>&nbsp; {{ chipLabel }}</span></p>
										<h1 class="heading" style="margin: 0 0 18px 0; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 30px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.15; color: #111112;">{{ mailHeading }}</h1>
										{{> main }}
										<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
											<tr>
												<td height="1" style="height: 1px; line-height: 1px; font-size: 0; background-color: #e4e6ec;">&nbsp;</td>
											</tr>
										</table>
										<p style="margin: 18px 0 0 0; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 14px; line-height: 1.55; color: #5c5c61;">{{ note }}</p>
									</td>
								</tr>
							</table>
						</td>
					</tr>
					<tr>
						<td align="center" style="padding: 24px 16px 0 16px; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 13px; line-height: 1.6; color: #5c5c61;">
							<p style="margin: 0 0 4px 0; font-weight: 600; color: #3a3a3f;">Exquis Hub</p>
							<p style="margin: 0;">Your whole company, beautifully in order.<br />You got this because of an action on your Exquis Hub account. Replies to this address are not read.</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>

</html>`;
