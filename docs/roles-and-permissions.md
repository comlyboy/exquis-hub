# Roles and permissions

## The model

- A **permission** is a string such as `ticket:view`. The full list lives in `server/src/constant/permissions.ts`, which the frontend re-exports. A permission can never exist on one side only.
- A **role** is a named set of permissions that an owner creates for their business.
- An **owner** holds every permission by being the owner. They need no roles, and no role is an owner role.
- A **person** (`type: 'user'`) holds the union of the permissions of the roles they were given. A role that was deleted gives nothing, even while the person still holds its id.
- Nothing seeds default roles. A new business has none. The owner makes the roles first, then invites people into them.

## Rules the server enforces

- Every route lists the permissions it needs with `@RequiredPermissions(...)`. Holding any one of them is enough. A route with no list is open to any signed in person, for example `GET /users/me`.
- Listing roles needs `role:view`, `user:add` or `user:assign-role`, so whoever invites people can choose from the roles even without `role:view`.
- Role names are unique within a business, ignoring letter case (409 otherwise).
- Only real permissions can go in a role (400 otherwise), and at least one is required.
- Someone who is not the owner can only put permissions in a role that they hold themselves (403 otherwise). A role is a way to hand permissions to others, so this stops anyone with `role:add` from granting themselves everything.
- A role someone still holds cannot be deleted (409 with how many people hold it). Deleting is soft: the role is flagged `isDeleted`.
- Inviting into a role that is not in the business gets 400 "One of the roles does not exist."
- The frontend hides what a person may not use, but only the server's checks protect data.

## Permissions

| Group | Permissions |
| --- | --- |
| ticket | `ticket:view`, `ticket:add` |
| chat | `chat:use` |
| eoh | `eoh:view`, `eoh:manage` |
| knowledge | `knowledge:view`, `knowledge:add`, `knowledge:publish` |
| directory | `directory:view` |
| access | `access:view`, `access:grant`, `access:grant-self`, `access:connect-tool`, `access:read-audit` |
| learning | `learning:view`, `learning:approve-plan`, `learning:assign`, `learning:view-all` |
| leave | `leave:view`, `leave:view-all`, `leave:add`, `leave:approve` |
| onboarding | `onboarding:view` |
| expense | `expense:view`, `expense:view-all`, `expense:add`, `expense:approve`, `expense:pay`, `expense:export` |
| asset | `asset:view`, `asset:view-all`, `asset:add`, `asset:return` |
| subscription | `subscription:view`, `subscription:add`, `subscription:edit`, `subscription:assign-seat` |
| user | `user:view`, `user:add`, `user:assign-role`, `user:set-manager`, `user:deactivate` |
| role | `role:view`, `role:add`, `role:edit`, `role:delete` |

Adding a permission means adding it to `DefinedUserPermissions` and, for the screens, to the permission catalog in `frontend/src/data/permissions.ts` so it appears in the role form with a label and a description.

## In the frontend

- `useCanView([...permissions])` decides whether to show a button or a card. Owners always pass.
- `requirePermissionLoader([...])` guards a route. It waits once for the server's word on the person's permissions before turning anyone away.
- The sidebar shows each module only to people who hold one of its permissions (`frontend/src/components/dashboard/navigation.ts`).
- Roles screens: `/users/roles` (list), `/users/roles/add`, `/users/roles/:roleId` (what it grants, who holds it, edit, delete). The roles store (`frontend/src/store/roles.store.ts`) follows the Workinance roles store.
