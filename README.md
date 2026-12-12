# Exquis Hub

A company portal: help desk, knowledge base, people and roles, leave and expenses, assets, learning and more. An owner registers, creates a business, adds roles, then invites people into those roles.

| Folder | What it is |
| --- | --- |
| [`server/`](server) | NestJS API on AWS Lambda, one DynamoDB table, email through SES |
| [`frontend/`](frontend) | React, Vite and Tailwind app |
| [`docs/`](docs) | Documentation for developers |

Start with [docs/getting-started.md](docs/getting-started.md), and see [docs/README.md](docs/README.md) for the full list.

```bash
cd server   && npm install && cp .env.example .env && npm run start:dev   # http://localhost:3200/v1
cd frontend && npm install && npm run dev                                 # http://localhost:5173
```
