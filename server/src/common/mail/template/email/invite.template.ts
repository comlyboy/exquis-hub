export const InviteMailTemplate = `{{#> paragraph }}Hi {{ user.firstName }}, your account is ready. Sign in with your work email and the temporary password below. You will choose your own right after.{{/paragraph}}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf3ff" style="margin: 0 0 26px 0; background-color: #eaf3ff; border-radius: 18px;">
	{{> credentialRow label="Sign in with" value=user.email size="16px" spacing="normal" }}
	<tr>
		<td colspan="2" height="1" style="height: 1px; line-height: 1px; font-size: 0; background-color: #d3e3f8;">&nbsp;</td>
	</tr>
	{{> credentialRow label="Temporary password" value=code size="24px" spacing="3px" }}
</table>
<p style="margin: 0 0 12px 0; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 14px; font-weight: 600; line-height: 1.4; color: #111112;">What happens next</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 16px 0;">
	{{#> step number="1" }}Sign in with the details above.{{/step}}
	{{#> step number="2" }}Check your profile and accept how we work.{{/step}}
	{{#> step number="3" }}Choose your own password. The temporary one stops working.{{/step}}
</table>
{{> button label="Sign in to Exquis Hub" }}`;
