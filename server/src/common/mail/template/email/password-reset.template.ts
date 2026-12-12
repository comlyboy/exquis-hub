export const PasswordResetMailTemplate = `{{#> paragraph }}Hi {{ user.firstName }}, we got a request to reset the password on your Exquis Hub account. Enter this code to choose a new one.{{/paragraph}}
{{> codeBlock caption="This code works for 15 minutes." }}
{{> button label="Choose a new password" }}`;
