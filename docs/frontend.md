# Frontend

React 19, Vite, Tailwind v4, react-router (data router), zustand, react-hook-form with zod, driver.js for the welcome tour. TypeScript throughout, checked with `tsc -b`, linted with oxlint and formatted with prettier.

## Source layout

| Folder | Holds |
| --- | --- |
| `pages/` | One component per screen, grouped by module (`auth`, `roles`, `users`, `help-desk`, `hr`, ...) |
| `components/` | The pieces screens are made of: `ui/` (cards, buttons, dialogs, icons), `forms/` (inputs), `dashboard/` (the shell, sidebar and navigation), and one folder per module |
| `routes/` | `app.routes.tsx` (the router) and `route-guards.ts` (the guards) |
| `store/` | Zustand stores |
| `lib/` | `http.ts` (the API client), `product-tour.ts`, and helpers |
| `hooks/` | `useProductTour` and a few others |
| `database/` | The browser database: sign in and business only |
| `schemas/` | zod schemas for forms |
| `data/` | Permissions (re-exported from the server), brand colours, and sample data for modules not yet connected |
| `styles/design-tokens.css` | The colour tokens, light and dark |

## Routing and guards

Routes are in `routes/app.routes.tsx`. Guards run as route loaders, so a page does not even download until it is allowed.

| Guard | Sends you away when |
| --- | --- |
| `redirectIfSignedInLoader` | you are signed in: to where you belong |
| `registerLoader` | you have a business or are invited. An owner without a business stays and resumes on step 2 |
| `requireAuthLoader` | you are signed out (to `/login`), or invited, or without a business, or unverified |
| `requirePendingVerificationLoader` | you are not an unverified owner |
| `requireInvitedLoader` | you are not an invited person |
| `requirePermissionLoader([...])` | you hold none of the permissions |

`landingPathFor(session)` is the one place that says where a signed in person belongs.

Public pages: `/login`, `/register`, `/verify-email`, `/activate`, `/forgot-password`. Everything under `/` needs a verified, activated person with a business.

## Talking to the server

Always through `sendHttpRequest` in `lib/http.ts`. It adds the token and the `business_id` header from the auth store, retries once after a refresh on a 401, and throws `ApiError` with the server's message. Stores show failures with `useAlertStore().showError(error, fallback)`.

## Stores

| Store | Data |
| --- | --- |
| `auth.store.ts` | The session, see [authentication.md](authentication.md) |
| `roles.store.ts` | Roles from the server: `fetchRoles`, `fetchRole`, `createRole`, `updateRole`, `deleteRole` |
| `users.store.ts` | `members` from the server (`fetchMembers`, `invite`), and sample `users` for modules still on sample data |
| `alert.store.ts` | The toast messages |
| `sidebar.store.ts` | Whether the sidebar is collapsed (memory only) |
| the module stores (`tickets`, `knowledge`, `leave`, `expenses`, `assets`, `subscriptions`, `upskill`, `chat`, `access`, `eoh`, `notices`, `departments`) | Sample data in memory until each module is connected |

Roles and members are reset when someone signs out. A business switch reloads the app.

There is no React Context anywhere. Shared state lives in zustand.

## Forms

- `initUseForm` (`utils/initUseForm.ts`) wraps react-hook-form with a zod schema from `schemas/`. Validation rules live in the schema, never inline.
- Inputs are `FormTextInputComponent`, `FormSelectInputComponent`, `FormTextareaInputComponent`, `FormPinInputComponent`, `FormPermissionGroupsComponent`, and others in `components/forms/`.
- Every password field gets a show or hide button inside the input.
- A submit button stays disabled until the form is valid.
- Page headers use `PageHeaderComponent`. Its action buttons use the `compact` size. Only the form card is narrowed on a form page, the header spans the page.

## Theme

- The look depends only on the signed in person's `settings.preferredTheme`. Signed out screens are light. Nothing is stored in the browser for it.
- Choosing a theme on the profile page calls `PATCH /users/me/settings` and the app switches only after the server confirms. The buttons wait while it saves.
- `styles/design-tokens.css` defines the light set (on `:root`) first and the dark set (`[data-theme='dark']`) after it. The order matters: both selectors weigh the same, so the dark set must come later to win.
- Brand colours (the six logo colours) are in `data/brand.ts`. The logo, wordmark and icon are components in `components/ui/`.

## Welcome tour

- Built with driver.js in `lib/product-tour.ts` and started by `useProductTour`.
- It starts by itself whenever `session.shouldTakeTour` is true, which means the server's `hasCompletedProductTour` is `false`.
- Closing it early (the close button, Escape, a click outside) does not change anything on the server, so it comes back on the next load.
- Reaching the last step and pressing Done calls `PATCH /users/me/settings` with `hasCompletedProductTour: true`. After that it never starts by itself again.
- "Take a tour" on the profile page runs it on demand at any time.

## Browser storage

IndexedDB holds the sign in and the business information, and the accounts this device remembers. That is all. No other data is kept in the browser (no `localStorage`, no drafts, no cached lists). Everything else is fetched from the API.

## Environment

`VITE_API_URL` is the only setting. It defaults to `http://localhost:3200/v1`.
