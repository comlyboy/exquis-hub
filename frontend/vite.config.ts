import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		// The permission list is shared from ../server, so the dev server may read one level up.
		fs: { allow: ['..'] },
	},
	resolve: {
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
	},
});
