# Getting started

## Requirements

- Node 24 and npm.
- AWS credentials that can read and write the development DynamoDB table and send email through SES (the default profile on your machine is used).
- Git.

## Server

```bash
cd server
npm install
cp .env.example .env        # then set SERVER_SECRET_KEY: openssl rand -hex 32
npm run start:dev           # http://localhost:3200/v1
```

The server always listens on port 3200 and serves every route under `/v1`. In development it uses the table `exquis-hub-db-development` in `us-east-1`. If that table does not exist yet, create it once:

```bash
npm run create-table -- development
```

### Environment

| Variable | Required | Meaning |
| --- | --- | --- |
| `NODE_ENV` | no | `development` (default), `staging` or `production`. Production uses its own table; every other stage uses the development one. |
| `ENABLE_DEBUG` | no | `true` logs every database call. |
| `SERVER_SECRET_KEY` | yes | Signs access tokens, refresh tokens and email codes. Deployed stages read it from Parameter Store. |

### Checks and tests

```bash
npm run check        # type check, lint (oxlint) and prettier check
npm test             # unit tests (vitest)
npm run test:e2e     # end to end tests
```

## Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

The frontend talks to `VITE_API_URL`, which defaults to `http://localhost:3200/v1`. Copy `.env.example` to `.env.local` to change it. Port 3000 is kept free for other projects, so do not move the dev server there.

```bash
npm run check        # type check, lint (oxlint) and prettier check
npm run build        # type check and production build
```

## First run

The table starts empty. Open the frontend and register. The verification code is sent by email, so use an address you can read. After verifying, create your business, then add roles under Users, then invite people.

## Handy facts

- Passwords need at least 10 characters with a letter and a number.
- A person invited to a business gets an 8 digit temporary password by email and chooses their own on first sign in.
- Test email without sending to a real inbox by using the SES simulator addresses such as `success+anything@simulator.amazonses.com`.
