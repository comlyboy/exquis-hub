import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Tells every crawler to stay away. The deployed site must send the same header (see the README). */
const noIndexHeaders = {
	'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
};

export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		headers: noIndexHeaders,
		// The permission list is shared from ../server, so the dev server may read one level up.
		fs: { allow: ['..'] },
	},
	preview: { headers: noIndexHeaders },
	resolve: {
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
	},
});
