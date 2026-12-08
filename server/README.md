# Exquis Hub server

NestJS 12 (ESM) on AWS Lambda behind API Gateway HTTP API. No feature endpoints yet.

## Local

```bash
npm install
cp .env.example .env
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

Region `us-east-1`, CDK toolkit stack `exquis-hub-toolkit`, qualifier `exquishub`.
Stacks: `exquis-hub-api-layer`, `exquis-hub-api-staging`, `exquis-hub-api-production`.

Synth needs AWS credentials (it reads `/exquis-hub/<stage>/*` from Parameter Store) and the matching build:

```bash
npm run build:layer && npm run synth:layer
npm run build:dist && npm run synth:staging
```

Deploy by hand with `npx cdk deploy <stack> -c cdk_stack=<stack> --toolkit-stack-name exquis-hub-toolkit`, or run the "Deploy Applications" GitHub workflow. The first time,
publish the layer before the API.

Set up once, outside CDK, before the API can use them:

- DynamoDB tables `exquis-hub-db-development` and `exquis-hub-db-production` (key design comes with the first module).
- Custom domain, certificate and DNS for `hub.exquisappfactory.com`, and the frontend bucket and CloudFront distribution.
