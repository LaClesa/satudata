import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [sveltekit()],
	test: {
		// server-only logic (mapping, xlsx) is plain TS, no DOM needed
		environment: 'node',
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
