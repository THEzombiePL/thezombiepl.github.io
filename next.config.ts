import type { NextConfig } from 'next';
import { getBasePath } from './lib/basePath';
import widths from './lib/image-widths.json';

const basePath = getBasePath();

const nextConfig: NextConfig = {
	output: 'export',
	basePath,
	env: { NEXT_PUBLIC_REPO_NAME: basePath },
	images: {
		loader: 'custom',
		loaderFile: './lib/imageLoader.ts',
		deviceSizes: [...widths, 1600],
		imageSizes: [],
		unoptimized: process.env.NODE_ENV === 'development',
	},
	trailingSlash: true,

	transpilePackages: ['next-mdx-remote'],
};
export default nextConfig;
