# Deployment

## What gets deployed

| Piece | Where | How |
| --- | --- | --- |
| Lambda layer | AWS Lambda layer `exquisHubApiLayer` | CDK stack `exquis-hub-api-layer`. The API's runtime dependencies |
| API | Lambda plus API Gateway HTTP API, log group, IAM | CDK stack `exquis-hub-api-<staging|production>` |
| Frontend | S3 bucket plus CloudFront | `aws s3 sync` and an invalidation |
| Data | DynamoDB table | Created by hand, never by CDK |

Region `us-east-1`. CDK toolkit stack `exquis-hub-toolkit`, qualifier `exquishub`. The CDK code is in `server/cdk/` (`bin/app.ts`, `lib/api-stack.ts`, `lib/layer-stack.ts`, `lib/constants.ts`, `lib/parameters.ts`).

## The workflow

`.github/workflows/deploy.yml`, "Deploy Applications", run by hand. Choose an environment and any of:

- **layer:** builds the production dependencies and deploys the layer stack. Run it whenever server dependencies change, then raise `LAMBDA_LAYER_VERSION` in `cdk/lib/constants.ts`.
- **api:** runs `npm run check` and `npm test`, builds `dist/lambda.mjs`, then bootstraps and deploys the API stack. The layer is deployed in its own run.
- **frontend:** runs the checks, builds with `VITE_API_URL`, syncs to S3 and invalidates CloudFront.

Repository variables the workflow needs: `AWS_ROLE_ARN` (a GitHub OIDC role), `STAGING_S3_BUCKET`, `PRODUCTION_S3_BUCKET`, `STAGING_CLOUDFRONT_ID`, `PRODUCTION_CLOUDFRONT_ID`, `STAGING_API_URL`, `PRODUCTION_API_URL`. The API itself needs no repository secrets: it reads its settings from Parameter Store.

## Set up once, outside CDK

1. **DynamoDB table.** `npm run create-table -- development` or `-- production`. Production gets deletion protection and point in time recovery. The production table does not exist yet: create it before the first production deploy. If you change the indexes, update `scripts/create-table.sh` too and add the index to existing tables with `aws dynamodb update-table`.
2. **Parameter Store**, per stage under `/exquis-hub/<stage>/`: `SERVER_SECRET_KEY`, a SecureString from `openssl rand -hex 32`.
3. **Custom domain, certificate and DNS** for `hub.exquisappfactory.com` (production) and `staging.hub.exquisappfactory.com` (staging), plus the frontend bucket and CloudFront distribution. Use DNS validated ACM certificates; a certificate for CloudFront must be in `us-east-1`.
4. **SES:** the sender domain must be a verified identity in `us-east-1`, and the account out of the SES sandbox.

## CORS and origins

- API Gateway answers the browser's preflight itself, for exactly the origins in `corsOriginsByStage` and the headers in `allowedRequestHeaders` (`Authorization`, `Content-Type`, `Accept`, `business_id`). If the frontend sends a new header, add it there.
- The server also refuses any other origin (`allowedOriginMiddleware`): `https://*.exquisappfactory.com` always, and `localhost` only when not deployed.

## Checks before deploying

```bash
cd server   && npm run check && npm test && npm run build:dist
cd frontend && npm run check && npm run build
```

## Open items

- The `exquisappfactory.com` DNS zone was not found among the Route 53 zones in the Exquis AWS account. Confirm where its DNS lives before pointing the hub domains at CloudFront and API Gateway.
- The mail sender is borrowed from Workinance until an Exquis mail domain is verified.
