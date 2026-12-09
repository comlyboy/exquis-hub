import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	// Resolves the path aliases declared in tsconfig.json, including the ones
	// added by `nest g library`.
	plugins: [tsconfigPaths()],
	test: {
		globals: true,
		// The configuration module needs a secret; tests use their own, never the one in .env.
		env: { SERVER_SECRET_KEY: 'test-secret-key', NODE_ENV: 'test' },
		root: './',
		include: ['**/*.spec.ts'],
	},
});
