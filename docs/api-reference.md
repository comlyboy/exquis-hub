# API reference

Base address: `http://localhost:3200/v1` locally. Every route is under `/v1`.

## Conventions

- **Auth:** `Authorization: Bearer <access token>` on every route except the ones marked public.
- **Business:** routes that work inside a business read the header `business_id: <business id>`. An owner must send it; an invited person's own business is used when it is left out.
- **Success:** `{ "success": true, "statusCode": 200, "message": "...", ...data }`.
- **Failure:** every error has the same shape:

```json
{
  "success": false,
  "statusCode": 409,
  "message": "A role with that name already exists.",
  "error": { "statusCode": 409, "message": "...", "method": "POST", "path": "/v1/roles", "timestamp": "2026-12-12T08:58:52.008Z" }
}
```

`message` is a list of strings for a failed validation. A bare 401 says "Your login session has expired. Please log in again!". A 5xx always says "Internal server error!" and the cause goes to the log. A bad token is 422, not a crash.

## Auth

| Method and path | Access | Body | Answer |
| --- | --- | --- | --- |
| `POST /auth/register` | public | `name`, `email`, `password` | 201. `token`, `refreshToken`, `user`, `businesses: []` |
| `POST /auth/login` | public | `email`, `password` | `token`, `refreshToken`, `user`, `businesses` |
| `POST /auth/refresh` | public | `refreshToken` | `token`, `user`, `businesses` |
| `POST /auth/logout` | public | `refreshToken` | message |
| `POST /auth/verify-email` | signed in, unverified owner | `verificationCode` | `user`, `businesses` |
| `POST /auth/resend-verification` | signed in, unverified owner | none | message |
| `POST /auth/forgot-password` | public | `email` | message (same answer for any email) |
| `POST /auth/reset-password` | public | `email`, `verificationCode`, `password` | message |
| `PATCH /auth/password` | signed in | `currentPassword`, `newPassword` | `token`, `refreshToken` |

## Businesses

| Method and path | Access | Body | Answer |
| --- | --- | --- | --- |
| `GET /businesses` | signed in | none | `businesses`: an owner's, or the one a person was invited into |
| `POST /businesses` | owner | `name`, optional `address`, optional `timeZone` | 201. `business`, `businesses` |

## Users

| Method and path | Permission | Body | Answer |
| --- | --- | --- | --- |
| `GET /users/me` | any signed in person | none | `user`, `businesses` |
| `PATCH /users/me/settings` | any signed in person | any of `acceptTermsCondition`, `acceptSmsNotification`, `acceptEmailNotification`, `preferredTheme` (`light` or `dark`), `hasCompletedProductTour` | message |
| `POST /users/me/activation` | an invited person | `password`, `acceptRules: true` | `user` |
| `GET /users` | `user:view` | none | `users`: `id`, `email`, `name`, `department`, `jobTitle`, `managerEmail`, `roles`, `type`, `status` for the business's people. Owners are not listed |
| `POST /users` | `user:add` | `email`, `name`, `department`, `jobTitle`, optional `managerEmail`, `roles` (1 or more role ids) | 201. `user`. The temporary password is emailed, never returned |

## Roles

| Method and path | Permission | Body | Answer |
| --- | --- | --- | --- |
| `GET /roles` | `role:view`, `user:add` or `user:assign-role` | none | `roles` |
| `GET /roles/:roleId` | same | none | `role` |
| `POST /roles` | `role:add` | `name`, optional `description`, `permissions` (1 or more) | 201. `role` |
| `PATCH /roles/:roleId` | `role:edit` | `name`, optional `description`, `permissions`. An omitted description is removed | `role` |
| `DELETE /roles/:roleId` | `role:delete` | none | message |

A role is `{ id, name, permissions, description? }`.

## Status codes you will meet

| Code | Meaning |
| --- | --- |
| 400 | Validation failed, an unknown permission, or an unknown role |
| 401 | No or expired token, or wrong login |
| 403 | Not allowed: missing permission, unverified owner, invited person on a closed route, someone else's business, or granting a permission you do not hold |
| 404 | The role (or route) does not exist |
| 409 | Email already registered, duplicate role name, or deleting a role someone still holds |
| 422 | No business chosen, or a bad or expired token |
| 429 | Rate limit |
