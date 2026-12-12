# Email

Email is sent through AWS SES by `MailService` (`server/src/common/mail/mail.service.ts`). It is always on.

## Settings

| Setting | Where | Now |
| --- | --- | --- |
| Sender | `mailSender` in `src/constant/index.ts` | `Exquis Hub <noreply@mail.workinance.com>` (borrowed until an Exquis domain is verified) |
| SES region | `mailRegion` | `us-east-1` |
| Links in emails | `appUrl` in `src/configuration/index.ts` | `https://hub.exquisappfactory.com` when deployed, `http://localhost:5173` locally |

The deployed Lambda role may send mail (`ses:SendEmail`). Locally, your default AWS credentials are used and must be allowed to send from the sender's domain. A failed send is logged and never fails the request: the person can ask for another code.

## The emails

| Email | Sent when | Template |
| --- | --- | --- |
| Verify your email | An owner registers, or asks for a new code | `verify-email` |
| Reset your password | Someone asks for a reset code | `password-reset` |
| You are invited | A person is invited, with their temporary password | `invite` |
| Welcome aboard | An owner verifies their email | `welcome` |

## How the templates are built

Like Workinance, each email is a Handlebars template with a shared layout. They live in `src/common/mail/template/email/`.

```
verify-email.template.html      the email's own content: edit this one
verify-email.template.ts        the same markup as a string, which the server imports
partial/
  base.template.html            the shared layout: logo strip, wordmark, chip, heading, footer
  button.template.html          {{> button label="..." }}
  code-block.template.html      {{> codeBlock caption="..." }}
  paragraph.template.html       {{#> paragraph }}...{{/paragraph}}
  credential-row.template.html  a row of the credentials panel
  step.template.html            {{#> step number="1" }}...{{/step}}
```

Every `.html` has a `.ts` twin with the same markup, because the Lambda bundle cannot read files at run time. **Keep the two in step by hand when you change one.** There is no generator.

The layout reads these fields: `mailTitle`, `chipLabel`, `chipColour`, `chipTint`, `mailHeading`, `note`. Emails also read `user.firstName`, `code` and `ctaUrl`. `ctaUrl` is built by the server from encoded parts, so it is written with triple braces and not escaped again. Every other field is HTML escaped.

## Adding an email

1. Add `name.template.html` and its `.ts` twin, using the partials.
2. Register the template and its partials in `mail.service.ts` and add a `sendXMail` method with its subject, chip, heading, note and link.
3. Add a test in `mail.service.spec.ts` (it captures what would go to SES).
4. Look at the result: render it to an `.html` file and open it in a browser, and check a phone width too.

## Known gaps

- The wordmark is drawn as text in the logo colours. A hosted PNG of the real logo is needed (email clients do not show SVG reliably).
- The sender domain is borrowed from Workinance.
