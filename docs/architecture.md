# Architecture

## The two packages

| | `server/` | `frontend/` |
| --- | --- | --- |
| Framework | NestJS 12 (ESM) | React 19, Vite |
| Language | TypeScript | TypeScript |
| State and data | DynamoDB (one table), SES for email | Zustand stores, the API |
| Styling | none | Tailwind v4, design tokens in `src/styles/design-tokens.css` |
| Tests | vitest | type check, lint and build (no unit tests yet) |
| Lint and format | oxlint, prettier | oxlint, prettier |
| Runs on | AWS Lambda behind API Gateway (HTTP API) | S3 and CloudFront |

## Repository layout

```
.github/workflows/deploy.yml   manual deploy of the layer, the API and the frontend
docs/                          this documentation
server/
  src/
    core/                      auth, business, roles, users: controller, service, dto, entities
    daos/                      the only code that talks to DynamoDB
    common/mail/               the mail service and the email templates
    decorator/ guard/ filter/ middleware/ interceptors/   cross cutting Nest pieces
    constant/                  permissions and role types (shared with the frontend)
    helper/ utils/ schemas/    small shared code
  scripts/create-table.sh      creates the DynamoDB table
  cdk/                         the AWS stacks
frontend/
  src/
    pages/ components/         screens and the pieces they use
    routes/                    the router and its guards
    store/                     zustand stores
    lib/ hooks/ utils/         the API client and helpers
    database/                  the browser database (sign in and business only)
    schemas/                   zod schemas for forms
    data/                      sample data for modules not yet connected to the server
```

## How a request travels

1. The browser calls `${VITE_API_URL}/path` through `sendHttpRequest` in `frontend/src/lib/http.ts`. It adds `Authorization: Bearer <token>` and, when a business is chosen, `business_id: <id>`.
2. API Gateway hands the request to the Lambda, which runs the NestJS app (`src/lambda.ts`).
3. Global middleware checks the origin, applies helmet and rate limits.
4. `AuthGuard` runs the JWT strategy. It loads the person, refuses unverified or invited people on routes they may not use, and resolves the business named in `business_id`. The result is the `currentUser`.
5. `PermissionGuard` checks the route's `@RequiredPermissions(...)` against the person's permissions.
6. The controller calls a service. A service calls DAOs. A DAO is the only place that builds DynamoDB queries.
7. Responses are wrapped by one interceptor: `{ success, statusCode, message?, ...data }`. Errors are shaped by two exception filters: `{ success: false, statusCode, message, error: { ... } }`.

## What the two packages share

- `server/src/constant/permissions.ts` is the single list of permissions. It has no imports, and the frontend re-exports it with a relative import in `frontend/src/data/permissions.ts`, so a permission can never exist on one side only.
- `server/src/constant/roles.ts` holds the `IRole` shape the same way.

## Environments

| Stage | Where it runs | Table |
| --- | --- | --- |
| development | your machine | `exquis-hub-db-development` |
| staging | AWS | shares the development table |
| production | AWS | `exquis-hub-db-production` (create it before the first production deploy) |
