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
memory, so everything resets on reload. Any valid email and password signs in. Only the theme is saved
(IndexedDB). Actions that need a server say so.

- Look: dark by default, with a light alternative behind the toggle. Colours are in `src/styles/design-tokens.css`.
- A new module: add it to `src/components/layout/navigation.ts` and `src/routes/app.routes.tsx`.
- Hosting needs CloudFront to return `index.html` for unknown paths, or refreshing `/hr` will fail.
