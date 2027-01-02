import type { KnipConfig } from 'knip';

const config: KnipConfig = {
	entry: ['lib/imageLoader.ts'],
	project: ['**/*.ts', '**/*.tsx'],

	// Imported in app/globals.css.
	ignoreDependencies: ['tailwindcss', '@tailwindcss/typography'],
};

export default config;
