import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// adapter-node: runs as a plain node process on a puskesmas LAN machine, no external platform dependency
		adapter: adapter({
			out: 'build'
		})
	}
};

export default config;
