# Exquis Hub server

NestJS 12 (ESM) on AWS Lambda behind API Gateway HTTP API. Endpoints so far: authentication and the signed-in person.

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
- Parameter Store, per stage under `/exquis-hub/<stage>/`: `SERVER_SECRET_KEY` (required, a SecureString from `openssl rand -hex 32`) and `MAIL_SENDER` (the SES "From" address once its domain is a verified SES identity), and `BUSINESS_ID` (optional, defaults to `exquis`).
- Custom domain, certificate and DNS for `hub.exquisappfactory.com`, and the frontend bucket and CloudFront distribution.

## Data

One DynamoDB table per stage (`exquis-hub-db-<development|production>`), key `id`, pay per request. Staging shares
the development table. Two indexes, both used by queries only (the table is never scanned). `businessId` holds a pointer such as `user:::exquis` (`<entityName>:::<BUSINESS_ID>`), built only by `businessKey()` in `src/helper/business-key.ts`, and it is set only on small list-style types, so that index is sparse and never holds tickets, messages or logs. `BUSINESS_ID` is a fixed setting per deployment (default `exquis`) and must never change once data exists:

| Index | Key | Used for |
| --- | --- | --- |
| `entityNameBusiness_createdAtDate_gsi` | `businessId`, `createdAtDate` | the small list-style types of one business (all users, all roles), oldest first |
| `userByEmail_gsi` | `email` | sign in and forgot password |

Entities: `user` (`src/core/users`), `role` (`src/core/roles`, keyed by a readable slug such as `it-support`) and `business` (`src/core/business`, one item with the fixed key `business:::<BUSINESS_ID>`, read by key and never queried).

A user is identified by their lowercased `email` only: there is no username. Statuses: `Pending verification` (the owner, before entering the emailed code), `Invited` (no password yet), `Active`, `Deactivated`.

### Setting up a business

`POST /v1/auth/register` (`name`, `email`, `businessName`, `password`) creates the business and its owner with the `super-admin` role, puts in the default roles if the table has none, and emails a 6 digit code. `POST /v1/auth/verify-email` (`email`, `verificationCode`) activates the owner and signs them in. `POST /v1/auth/resend-verification` sends a new code. Registration works only until an owner has verified: after that it answers 409 and people join by invitation. An owner who never verified is replaced by the next registration. The business's email domain is the owner's, and invitations must use it. Seeding also creates the business, so a seeded table is already set up.

```bash
SEED_PASSWORD='Choose-A-Password-1' npm run seed        # default roles and the demo people (development)
npm run seed -- --admin you@exquisappfactory.com "Your Name"   # first admin: set a password with "Forgot password"
```

Never seed the demo people into production.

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
| `POST /users` | `user:add` | invites a person (business address only) and emails them a code |

Passwords need 10 or more characters with a letter and a number. Login is rate limited per IP and per email. A person
who is deactivated is turned away on their next request, not when their token ends. Permissions come from roles
(`src/constant/roles.ts`, seeded into the table) and are checked by `PermissionGuard` with `@RequiredPermissions(...)`.
The permission list in `src/constant/permissions.ts` is the one the frontend imports.

Without `MAIL_SENDER`, codes are printed in the server log instead of emailed (development only). Set
`DISABLE_RATE_LIMIT=true` in `.env` to switch rate limits off locally; it is ignored once deployed.
