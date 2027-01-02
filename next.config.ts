import type { NextConfig } from 'next';
import { getBasePath } from './lib/basePath';
import widths from './lib/image-widths.json';

const basePath = getBasePath();
const devHost = process.env.NEXT_DEV_ALLOWED_HOST;

const nextConfig: NextConfig = {
	allowedDevOrigins: devHost ? [devHost] : [],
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
