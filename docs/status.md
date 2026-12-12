# Status

What works against the real server, what is still sample data, and the known gaps. Update this as modules are connected.

## Connected to the server

- Registering, verifying, signing in and out, refresh, forgot and reset password, change password.
- Businesses: create, list, switch (owners).
- Roles: list, create, edit, delete.
- People: list and invite. Invited people activate their account on first sign in.
- Account settings: preferred theme, the welcome tour flag.
- Email: verify, reset, invite and welcome emails.

## Still on sample data

The frontend modules below run on in-memory sample data. They keep working for the screens, but nothing is saved to the server yet: help desk (tickets, access, tools, audit log), knowledge, team and chat, EOH resumes, upskill, HR and leave, expenses, assets and subscriptions, news and notices, departments.

Each module's store in `frontend/src/store/` and its data in `frontend/src/data/` are the place to start when connecting one. Follow the pattern in `roles.store.ts`: `fetch...`, `create...`, `update...`, `delete...`, with the store showing alerts.

## Known gaps

- **Editing a person.** There is no endpoint to change someone's roles, manager or status, so the People list has no manage button. `ManageUserComponent` is kept for when it exists.
- **The owner is not in the People list.** The list reads people by their `businessId` and an owner has none. Add them from the business's `ownerId` if they should show.
- **Profile page.** The profile form reads sample people, so it is empty for real accounts.
- **Business settings.** No screen edits a business (name, address, time zone, clock and date format) or its `staffRules`. The invited person's "how we work" step still shows placeholder rules.
- **Adding a second business.** The server supports it (`POST /businesses`) but the UI has no button for it any more. The register page creates the first.
- **Notification settings.** `acceptEmailNotification` and `acceptSmsNotification` exist and can be saved, but no screen changes them.
- **Email.** The wordmark is text, not the real logo image, and the sender domain is borrowed.
- **Deployment.** The production table does not exist yet, and DNS for the hub domains is unconfirmed. See [deployment.md](deployment.md).
- **Frontend tests.** The frontend has no unit tests yet. The server has 81.
