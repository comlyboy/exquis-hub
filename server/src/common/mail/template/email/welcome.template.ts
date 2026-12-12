export const WelcomeMailTemplate = `{{#> paragraph }}Hi {{ user.firstName }}, your email is confirmed and your Exquis Hub account is ready. Here is how to get your company set up.{{/paragraph}}
<p style="margin: 0 0 12px 0; font-family: Outfit,'Helvetica Neue',Helvetica,Arial,sans-serif; font-size: 14px; font-weight: 600; line-height: 1.4; color: #111112;">Your next steps</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 16px 0;">
	{{#> step number="1" }}Create your business. It takes one name.{{/step}}
	{{#> step number="2" }}Add roles that decide what each kind of person can do.{{/step}}
	{{#> step number="3" }}Invite your people into those roles. They get a temporary password by email.{{/step}}
</table>
{{> button label="Set up your business" }}`;
