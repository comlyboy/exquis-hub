# Exquis Hub frontend

React + Vite + Tailwind v4, React Router, Zustand, react-hook-form with Zod.

```bash
npm install
npm run dev
npm run build
npm run lint
```

The pages are UI only: no data is loaded or saved until the server has endpoints, and every action says so.

- Colours: `src/styles/design-tokens.css`. Product name: `src/config/branding.ts`.
- A new page: add it to `src/components/layout/navigation.ts` and `src/routes/app.routes.tsx`.
- Hosting needs CloudFront to return `index.html` for unknown paths, or refreshing `/tasks` will fail.
