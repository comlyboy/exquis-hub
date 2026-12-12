# Exquis Hub server

NestJS 12 (ESM) on AWS Lambda behind API Gateway HTTP API. Endpoints: authentication, businesses, users and roles. The project documentation is in [`../docs`](../docs).

## Local

```bash
npm install
cp .env.example .env     # then set SERVER_SECRET_KEY (openssl rand -hex 32)
npm run start:dev        # http://localhost:3200/v1
```

## Checks

```bash
npm run typecheck && npm run lint && npm test && npm run test:e2e
```

## Build

| Command | Output |
| --- | --- |
| `npm run build` | `dist/` compiled with tsc, for `start:prod` |
| `npm run build:dist` | `dist/lambda.mjs`, the Lambda code |
| `npm run build:layer` | `dist-layer/`, runtime dependencies for the Lambda layer |

## AWS

Region `us-east-1`, CDK toolkit stack `exquis-hub-toolkit`, qualifier `exquishub`. Plain `aws-cdk-lib`, in the standard layout:

```
cdk/
  bin/app.ts          entry point: builds only the stack named by -c cdk_stack=<name>
  lib/api-stack.ts    ApiStack: Lambda, HTTP API (API Gateway v2), log group, DynamoDB and SES permissions
  lib/layer-stack.ts  LayerStack: the runtime dependencies layer
  lib/constants.ts    names, CORS origins, table names, timeouts
  lib/parameters.ts   reads /exquis-hub/<stage>/* from Parameter Store at synth time
  test/               assertion tests for both stacks (run with npm test)
```

Stacks: `exquis-hub-api-layer`, `exquis-hub-api-staging`, `exquis-hub-api-production`.

Synth needs AWS credentials (it reads `/exquis-hub/<stage>/*` from Parameter Store) and the matching build:

```bash
npm run build:layer && npm run synth:layer
npm run build:dist && npm run synth:staging
```

Deploy by hand with `npx cdk deploy <stack> -c cdk_stack=<stack> --toolkit-stack-name exquis-hub-toolkit`, or run the "Deploy Applications" GitHub workflow. The first time,
publish the layer before the API, and raise `LAMBDA_LAYER_VERSION` in `cdk/lib/constants.ts` after each new layer.

Set up once, outside CDK, before the API can use them:

- DynamoDB tables `exquis-hub-db-development` and `exquis-hub-db-production`: `npm run create-table -- development` (or `production`, which also gets deletion protection and point-in-time recovery). Only the development table exists for now: the production table was deleted on purpose and is created again with `npm run create-table -- production` before the first production deploy.
- Parameter Store, per stage under `/exquis-hub/<stage>/`: `SERVER_SECRET_KEY` (required, a SecureString from `openssl rand -hex 32`).
- Custom domain, certificate and DNS for `hub.exquisappfactory.com`, and the frontend bucket and CloudFront distribution.

## Data

One DynamoDB table per stage (`exquis-hub-db-<development|production>`), key `id`, pay per request. Staging shares
the development table. Three indexes, all used by queries only (the table is never scanned). One table serves every business: on the people and roles of a business, `businessId` holds a pointer such as `user:::<business id>` (`<entityName>:::<business id>`), built only by `businessKey()` in `src/helper/business-key.ts`, so one business can never list another's people. It is set only on small list-style types, so that index is sparse and never holds tickets, messages or logs. A business itself has no `businessId`: it is what they point at, and an owner's businesses are listed by `ownerId`:

| Index | Key | Used for |
| --- | --- | --- |
| `entityNameBusiness_createdAtDate_gsi` | `businessId`, `createdAtDate` | the small list-style types of one business (all users, all roles), oldest first |
| `userByEmail_gsi` | `email` | sign in and forgot password |
| `businessesByOwner_gsi` | `ownerId`, `createdAtDate` | every business an owner has, oldest first |

Entities: `user` (`src/core/users`; an owner has no `businessId` and owns businesses, a person invited into one carries its `businessId`), `role` (`src/core/roles`, an ordinary item with a generated id, tied to its business by `businessId`, soft deleted) and `business` (`src/core/business`, a generated id, with its `ownerId`, read by key or listed by owner).

A user is identified by their lowercased `email` only: there is no username, and an email belongs to one person on the whole platform, so sign in needs just the email and password. Statuses: `Pending verification` (the owner, before entering the emailed code), `Invited` (no password yet), `Active`, `Deactivated`.

### Setting up a business

As in Workinance's admin app:

1. `POST /v1/auth/register` (`name`, `email`, `password`) creates the owner's account, pending verification, signs them in at once and emails a 6 digit code. Any email that already has an account gets 409.
2. `POST /v1/businesses` (`name`, `address`, `timeZone`) creates a business owned by the caller. An owner may have as many as they like; requests name the one they are working in with the `business_id` header.
3. `POST /v1/auth/verify-email` (`verificationCode`, signed in) activates the owner; `POST /v1/auth/resend-verification` sends a new code. Until then an owner can only reach verify, resend, businesses and `/users/me`.

The owner then adds roles (`POST /v1/roles`) and invites people into them (`POST /v1/users`, any email, into the owner's business; `GET /v1/users` lists them). An abandoned registration leaves one pending user until the same email registers again.

There is no seeding: the table starts empty, and the owner registers, verifies their email, creates the business, adds roles, then invites people.

## Authentication

Invite only, so there is no register endpoint. All routes are under `/v1`.

| Route | Who | What |
| --- | --- | --- |
| `POST /auth/login` | anyone | email and password, returns `token` (15 min), `refreshToken` (7 days) and the person with their permissions |
| `POST /auth/refresh` | refresh token | a new access token and the person as they are now, so role changes arrive without signing in again |
| `POST /auth/logout` | refresh token | retires that device's refresh token |
| `POST /auth/forgot-password` | anyone | emails a 6 digit code (15 min). Answers the same whether or not the email has an account |
| `POST /auth/reset-password` | the code | sets the password and signs every device out. Also how an invited person sets a first password and becomes Active |
| `PATCH /auth/password` | signed in | needs the current password; signs other devices out |
| `GET /users/me` | signed in | the person and their permissions |
| `POST /users` | `user:add` | invites a person into the caller's business and emails them a temporary password |

Passwords need 10 or more characters with a letter and a number. Login is rate limited per IP and per email. A person
who is deactivated is turned away on their next request, not when their token ends. Permissions come from roles
(created by the owner, one item each with a `businessId` pointer) and are checked by `PermissionGuard` with `@RequiredPermissions(...)`.
The permission list in `src/constant/permissions.ts` is the one the frontend imports.

Email goes out through SES from `mailSender` in `src/constant/index.ts` (region `mailRegion`), which borrows the verified `mail.workinance.com` domain for now. The deployed Lambda role may send (`ses:SendEmail`). A failed send is logged and never fails the request.

Email templates live in `src/common/mail/template/email`: each email has a `.html` (to edit and preview) and a `.ts` twin holding the same markup as a string, which is what the server imports. Keep the two in step when you change one. A shared layout and shared pieces (button, code box, paragraph, step) sit in `partial/` and are called from the emails as Handlebars partials, e.g. `{{> button label="Sign in" }}`.
