export const VerifyEmailMailTemplate = `{{#> paragraph }}Hi {{ user.firstName }}, you are one step from setting up your business on Exquis Hub. Enter this code to confirm your email.{{/paragraph}}
{{> codeBlock caption="This code works for 15 minutes." }}
{{> button label="Enter the code" }}`;
