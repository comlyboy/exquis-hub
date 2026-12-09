import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [tsconfigPaths()],
	test: {
		globals: true,
		// The configuration module needs a secret; tests use their own, never the one in .env.
		env: { SERVER_SECRET_KEY: 'test-secret-key', NODE_ENV: 'test' },
		root: './',
		include: ['**/*.e2e-spec.ts'],
	},
});
