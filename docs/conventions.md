# Conventions

Rules the project follows. Keep following them.

## Follow Workinance

Auth, users, roles and businesses are copied from Workinance's approach, not reinvented. When adding something in those areas, read how Workinance does it first (the server's `auth.helper`, `jwt.strategy` and roles module, and the dashboard and admin apps on the client side). Differences should be deliberate and written down here.

## Data

- Roles, businesses and people are ordinary items with generated ids. A role's only tie to a business is its `businessId` pointer.
- An owner has no `businessId` and no roles. A person invited into a business has `businessId` and `roles`.
- Leave optional fields out. Never store an empty string for a field that has no value.
- Query indexes. Do not scan the table in application code.
- No seeding. The database starts empty and the owner registers.

## Server

- A controller takes the request, a service holds the rules, a DAO talks to DynamoDB. Nothing else builds queries.
- Every route lists its permissions with `@RequiredPermissions`. The server repeats every check the frontend makes.
- Errors are thrown as Nest `HttpException`s with a message the person can read. The filters shape them.
- Import files with the `.js` extension (ESM).
- Email templates: an `.html` beside its `.ts` twin, kept in step by hand.
- New permissions go in `src/constant/permissions.ts` only.

## Frontend

- The browser stores only auth data and business information. Fetch everything else from the API.
- No React Context. Use zustand stores.
- Component names end in `Component`; a component that takes children and lays them out ends in `LayoutComponent`.
- Build conditional class names with `parseClassnames`.
- Forms use `initUseForm` with a zod schema and the shared form inputs. Submit stays disabled until the form is valid.
- Header action buttons are `compact`. Only the form is narrow on a form page.
- The theme comes only from the account's preferred theme.
- Prefer full, descriptive names over abbreviations.

## TypeScript style

- Prefer `interface` over `type` for object shapes. Interfaces start with `I`.
- Enum members are `SCREAMING_SNAKE_CASE`.
- Tabs for indentation, formatted by prettier. Run `npm run check` in both packages before finishing.

## Writing

- User facing text and docs avoid em dashes.
- Local dev servers use a port other than 3000.
