# Authentication

Auth follows Workinance: an owner registers and owns businesses; everyone else is invited into one.

## Kinds of people

| | `type: 'owner'` | `type: 'user'` |
| --- | --- | --- |
| Who | The person who registered | Someone an owner or an admin invited |
| Holds | Every permission, with no roles | The permissions of the roles they were given |
| `businessId` | none: they own businesses through each business's `ownerId` | `user:::<business id>`: the business they were created in |
| `roles` | none | ids of the roles they hold |
| Businesses | as many as they like | exactly one |

## Statuses

`Pending verification` (an owner before entering the emailed code), `Invited` (a person on their temporary password), `Active`, `Deactivated`.

## Owner journey

1. **Register.** `POST /auth/register` with `name`, `email`, `password`. The owner is created as pending verification and is signed in at once (tokens come back in the answer). A six digit code is emailed. An email that already has an account gets 409, whether or not it was verified.
2. **Create the business.** The register page's second step calls `POST /businesses` with `name`, optional `address` and the owner's `timeZone`. This works before verification.
3. **Verify.** `POST /auth/verify-email` with the `verificationCode`, signed in. The status becomes `Active` and a welcome email is sent. `POST /auth/resend-verification` sends a new code.
4. **Add roles, then invite people.** See [roles-and-permissions.md](roles-and-permissions.md).

Until the code is entered, an owner can only reach verify, resend, `/businesses` and `/users/me`. Anything else answers 403 "Verify your email first". This is enforced in the JWT strategy (`src/core/auth/strategy/jwt.strategy.ts`).

## Inviting a person

`POST /users` (needs `user:add`) with `email`, `name`, `department`, `jobTitle`, optional `managerEmail`, and `roles` (at least one role id of the current business). The server:

1. creates the person as `type: 'user'`, status `Invited`, with the roles;
2. generates an 8 digit temporary password, stores only its hash and emails the password;
3. gives them the default settings, including `hasCompletedProductTour: false`.

The person signs in with the temporary password. Until they activate, they can only reach `/users/me` and `/users/me/activation`. `POST /users/me/activation` with `password` and `acceptRules: true` sets their own password and makes them `Active`. The frontend sends an invited person to `/activate`, a three step page: check your profile, accept the rules, choose a password.

## Signing in, tokens and sessions

- `POST /auth/login` with `email` and `password`. A wrong email and a wrong password give the same answer, and a decoy hash keeps the timing the same. A deactivated account gets 403.
- Access token: 15 minutes. Refresh token: 7 days. Up to 5 devices at once; signing in on a sixth drops the oldest.
- Refresh token ids are stored on the user (`refreshTokenIds`). `POST /auth/logout` removes one. Changing or resetting a password signs out the other devices.
- `POST /auth/refresh` with the `refreshToken` returns a new access token plus the person and their businesses as they are now, so a role edited elsewhere reaches an open session.
- `POST /auth/forgot-password` always answers the same, whether or not the email has an account. `POST /auth/reset-password` takes `email`, `verificationCode` and `password`; it also activates an invited person.
- `PATCH /auth/password` (signed in) takes `currentPassword` and `newPassword` and returns fresh tokens.
- The six digit codes are signed tokens, valid for 15 minutes, stored on the user as `verificationCode`.

## Which business a request is for

Every business scoped request carries the header `business_id`. The JWT strategy (`AuthHelper.findUserForRequest`) checks it:

- an owner may only name a business they own;
- an invited person may only name their own business, and with no header they work in it;
- a deactivated business is refused for its people.

Controllers read the result with `@CurrentBusiness('id')`. A request with no resolvable business gets 422 "Choose which business you are working in."

## Rate limits

| Route | Limits |
| --- | --- |
| `POST /auth/register` | 5 per hour per IP, 5 per hour per email |
| `POST /auth/verify-email` | 8 per 15 minutes per IP, 5 per 15 minutes per person |
| `POST /auth/resend-verification` | 5 per 15 minutes per IP, 3 per 15 minutes per person |
| `POST /auth/login` | 6 per minute per IP, 10 per 15 minutes per email |
| `POST /auth/forgot-password` | 5 per 15 minutes per IP, 3 per 15 minutes per email |
| `POST /auth/reset-password` | 8 per 15 minutes per IP, 5 per 15 minutes per email |
| `PATCH /auth/password` | 6 per 15 minutes per IP |
| `POST /businesses` | 10 per hour per IP |

## Settings

Every new account is created with `DEFAULT_USER_SETTINGS` (`src/core/users/entities/user.schema.ts`):

| Setting | Default | Notes |
| --- | --- | --- |
| `acceptTermsCondition` | `true` | |
| `acceptEmailNotification` | `true` | |
| `acceptSmsNotification` | `false` | |
| `preferredTheme` | `light` | The look of the app depends only on this |
| `hasCompletedProductTour` | `false` | `false` starts the welcome tour until it is finished |

`PATCH /users/me/settings` changes any of them. An account from before settings existed gets the defaults underneath, but no tour.

## In the frontend

The auth store (`frontend/src/store/auth.store.ts`) is modelled on the Workinance dashboard store.

- **State:** `user`, `token`, `refreshToken`, `business`, `businesses`, `isAuthenticated`, `hasLoadedPermissions`, and a derived `session` the screens read.
- **Actions:** `login`, `logout`, `setAccessToken`, `restoreAuthentication`, `loadPermissions`, `switchBusiness`, plus `signIn`, `register`, `verifyEmail`, `resendVerification`, `requestPasswordReset`, `resetPassword`, `changePassword`, `createBusiness`, `activateAccount`, `updateSettings`, `updatePreferredTheme`, `completeProductTour`.
- **Storage:** the browser database `exquis-hub`, store `auth`, holds three records: `auth` (token, refresh token, user), `business` (current business and the list) and `lastSignIns` (accounts this device remembers, for the sign in picker). Nothing else is kept in the browser.
- **Start up:** `main.tsx` waits for `restoreSession()`, which reads the saved session, then asks the server who this is in the background (`loadPermissions`). The look is the saved account's theme from the first paint.
- **Expiry:** a 401 triggers one shared refresh and a retry. A refused refresh token logs the person out. A dropped connection never does.
- **Switching business:** `switchBusiness` saves the choice and reloads the app, so every store starts fresh in the new business.

Where each kind of person belongs is decided in one place, `landingPathFor` in `frontend/src/routes/route-guards.ts`: invited goes to `/activate`, no business goes to `/register` (the page resumes on its business step), unverified goes to `/verify-email`, everyone else goes home.
