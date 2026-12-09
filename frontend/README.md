# Exquis Hub frontend

React + Vite + Tailwind v4, React Router, Zustand, react-hook-form with Zod.

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Dummy data

There is no backend yet. `src/data` holds sample records and the stores in `src/store` change them in
memory, so they reset on reload. The theme and who is signed in are kept in IndexedDB.

Authentication is relaxed until the server has it: `isAuthenticated` in `src/store/auth.store.ts` is
`true` and you start as `ada@` (company admin). To try another role, click your initials and sign in with
any password as `grace@` (HR), `mary@` (IT support), `david@` (accountant) or `femi@` (employee), all at
`exquisappfactory.com`.

## Roles and permissions

Permissions are `module:action` strings in `src/data/permissions.ts`. Roles are sets of them, and a person
may hold several. Check them with `useCanView` in components, `requiredPermissions` in the navigation and
`requirePermissionLoader` on routes. The server must repeat every check: hiding a button protects nothing.

- Look: dark by default, with a light alternative behind the toggle. Colours are in `src/styles/design-tokens.css`.
- A new module: add it to `src/components/dashboard/navigation.ts` and `src/routes/app.routes.tsx`.
- Hosting needs CloudFront to return `index.html` for unknown paths, or refreshing `/hr` will fail.

## Upskill

The learning module follows the "Upskill App Overview" document: skill interview, learning plans with
manager approval, check-ins, courses assigned by HR, team view and notifications. Plans come from the
built-in builder in `src/lib/upskill.ts`; AI suggestions and email notifications need the server.

## Where files go

Sorted like the Workinance dashboard: pages are grouped by module under `src/pages/<module>/` (home and
not-found stay at the top), the dashboard frame and navigation are in `src/components/dashboard/`, and a
module's own pieces are in `src/components/<module>/`.
