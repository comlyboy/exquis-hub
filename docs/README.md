# Exquis Hub documentation

Exquis Hub is a company portal: help desk, knowledge base, people and roles, leave and expenses, assets, learning and more, in one place. An owner registers, creates a business, adds roles, then invites people into those roles.

This folder is for developers working on the project.

| Document | What it covers |
| --- | --- |
| [getting-started.md](getting-started.md) | Run the server and the frontend locally, the checks, and the environment settings |
| [architecture.md](architecture.md) | The stack, the repository layout, how a request travels, and what is shared between server and frontend |
| [authentication.md](authentication.md) | Registering, verifying, signing in, inviting, activating, tokens, and how the frontend holds a session |
| [data-model.md](data-model.md) | The DynamoDB table, its indexes, and every stored entity |
| [roles-and-permissions.md](roles-and-permissions.md) | Owners, people, roles, the permission list and the rules around them |
| [api-reference.md](api-reference.md) | Every endpoint, who may call it, and the error shape |
| [frontend.md](frontend.md) | Routing, guards, stores, forms, theme and the welcome tour |
| [email.md](email.md) | The email templates, how to edit them, and how mail is sent |
| [deployment.md](deployment.md) | The AWS setup, the deploy workflow and what must exist first |
| [conventions.md](conventions.md) | Decisions and rules to keep following |
| [status.md](status.md) | What talks to the server today, what is still sample data, and known gaps |

## The short version

- Two packages: `server/` (NestJS on AWS Lambda, one DynamoDB table) and `frontend/` (React, Vite, Tailwind).
- The reference for how auth, users, roles and businesses work is the sibling project Workinance. When in doubt, do it the way Workinance does.
- The database starts empty. There is no seeding.
- The browser keeps only the sign-in and the business information. Everything else is fetched from the API.
