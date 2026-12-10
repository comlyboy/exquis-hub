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

Signing in is real. Start the server (`cd ../server && npm run start:dev`, which needs its `.env`) and sign in as one
of the seeded demo people, all at `exquisappfactory.com` with the password you gave `npm run seed`: `ada@` (company
admin), `grace@` (HR), `mary@` (IT support and grantor), `david@` (accountant) or `femi@` (member). `ngozi@` is invited
and sets a first password through "I forgot my password"; `peter@` is deactivated. The server address is
`VITE_API_URL` (default `http://localhost:3200/v1`).

The access token lives in memory and is renewed with the refresh token, which is kept in IndexedDB so a reload stays
signed in. A request that gets 401 is retried once after a refresh. Permissions arrive from the server with each
sign in and refresh. Everything except signing in, the person themself and the password flows still uses the dummy data
above until those endpoints exist.

## Roles and permissions

Permissions are `module:action` strings. The list lives in the server (`server/src/constant/permissions.ts`) and `src/data/permissions.ts` re-exports it, adding the labels the role screens show, so the two can never disagree. The default roles come from the server the same way. Roles are sets of them, and a person
may hold several. Check them with `useCanView` in components, `requiredPermissions` in the navigation and
`requirePermissionLoader` on routes. The server must repeat every check: hiding a button protects nothing.

- Look: dark by default, with a light alternative behind the toggle. Colours are in `src/styles/design-tokens.css`.
- A new module: add it to `src/components/dashboard/navigation.ts` and `src/routes/app.routes.tsx`.
- Hosting needs CloudFront to return `index.html` for unknown paths, or refreshing `/hr` will fail.

## Upskill

The learning module follows the "Upskill App Overview" document: skill interview, learning plans with
manager approval, check-ins, courses assigned by HR, team view and notifications. Plans come from the
built-in builder in `src/lib/upskill.ts`; AI suggestions and email notifications need the server.

## Help desk

The Help desk follows the "Iris Overview" document and is still named Help desk. It has:

- **Tickets**: private between the person who creates one (the assigner) and the one it is assigned to. Statuses
  are To do, In progress, In review, Done. The assignee can send a ticket to In review, but only its creator
  can mark it Done (rules in `src/lib/tickets.ts`). Board with drag and drop, plus a menu on every card for
  phones, and a list view. Every ticket keeps comments and a full history. Home shows tickets assigned to me,
  created by me and waiting for my review.
- **Notifications**: the bell (new ticket, status change, comment, access change) and Discord alerts linked
  under Profile, Notifications.
- **Access**: GitHub and AWS grants with an audit log. Roles are Member, Grantor and Admin. Only an admin can
  change their own access. Tool keys are write only and are never kept in the browser. A GitHub grant shows
  Invited until accepted. An Access request ticket lets its assignee grant access from inside the ticket.

Discord delivery, calling GitHub and AWS, and keeping the audit log all need the server. Until then they work on the dummy data above. The Iris document's self sign up and email
verification are not built: accounts are invited by an admin.

## News

The company newsroom at `/news`: announcements and updates, newest first, with the latest story featured and the rest
as cards, filtered by category (Announcement, Company, People, IT notice, Finance). Each story is its own page at
`/news/<id>`, written in Markdown. Home shows the latest three in the carousel and the latest five in "Latest news".
Guidelines are pages too, at `/guidelines/<id>`. Stories are dummy data in `src/data/news.ts`; nobody can write one
yet, which needs a news editor like the Knowledge one and server endpoints.

## Team

Where colleagues collaborate, apart from the work queue of the Help desk. **Chat** (`/team`): one to one and groups
of up to 50, unread counts and online dots; any member adds people, only the creator removes others, and if the
creator leaves the group passes to the next member. **People** (`/team/people`): a directory with titles and teams
and a Message button. The permissions are `chat:use` and `directory:view`. Old `/help-desk/chat` and
`/help-desk/people` links redirect here. Live chat and real presence need the server.

## Knowledge

Staff-only articles and instructions, like ServiceNow's knowledge base. Articles are Markdown (raw HTML is never
rendered) in categories with tags, as drafts or published, and each names the roles that may read it (none means
everyone). Search ranks title, tags, summary, then body. Writers (`knowledge:add`) edit their own articles;
publishers (`knowledge:publish`, HR and IT support by default) publish, unpublish and see every draft. A person
never learns that an article they cannot read exists: lists, search and direct links all hide it. The help desk
ticket form suggests articles while the title is typed, and the Home search finds them too. Articles are dummy
data in `src/data/knowledge.ts` until the server has article endpoints; the permissions already live on the server.
Image uploads, version history, review dates and "was this helpful" are not built yet.

## Layout

Wide screens (1024px and up) have a sidebar on the left: the logo, every module the person may open as an icon and a label, and their profile at the bottom. It stays in view while the page scrolls. The top bar then only carries the notification bell. Below 1024px the sidebar becomes a menu button that opens the same list in a drawer. The list is `navigation` in `src/components/dashboard/navigation.ts`, drawn by `SideNavigationComponent`.

The look (dark or light) is a setting of the profile, under **Profile, Appearance**, not a switch in the header. It is saved per person (in IndexedDB, keyed by email, until the server keeps profile settings) and applied when they sign in; someone who never chose gets the standard dark look. The device's last theme only decides the first paint.

## Search engines and navigation

This is a private app, so every search engine signal is off: `index.html` has `noindex, nofollow, noarchive,
nosnippet, noimageindex` robots tags and no description, Open Graph or Twitter card tags, `public/robots.txt`
disallows everything, the dev and preview servers send `X-Robots-Tag`, the API sends it on every response, and
external links carry `nofollow`. **The deployed site must send the same header**: add a response headers policy on the
CloudFront distribution with `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex`, so even a
crawler that ignores the page tags is told.

Going to another page is always a link (`<Link>`, or `ButtonLinkComponent` and the `actionTo` prop of the page
headers when it should look like a button), never a button that calls `navigate`, so it can be opened in a new tab and
announces itself as a link. `navigate` is kept only for what happens after an action: signing in or out, saving, creating
or deleting something, leaving a group, or a session ending.

## Alerts and form fields

Both follow Workinance. Tell the person something happened with `useAlertStore` (`showSuccess`, `showInfo`,
`showError`), never `toast` directly; `AlertComponent` is mounted once in `AppComponent` (bottom left, up to four,
with a close button). Selects are searchable comboboxes: `FormSelectInputComponent` takes `onCreate` to make it
creatable (see the department field on Profile and Invite), and `FormMultiSelectInputComponent` holds an array as
chips (the people pickers). Neither uses the `react-select` package, as in Workinance.

## Where files go

Sorted like the Workinance dashboard: pages are grouped by module under `src/pages/<module>/` (home and
not-found stay at the top), the dashboard frame and navigation are in `src/components/dashboard/`, and a
module's own pieces are in `src/components/<module>/`.
