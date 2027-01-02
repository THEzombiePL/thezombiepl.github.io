import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/mdx';
import { getMetadataBase } from '@/lib/siteUrl';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
	const base = getMetadataBase().href.replace(/\/$/, '');
	return [
		{ url: `${base}/` },
		...getAllProjects().map(({ slug }) => ({ url: `${base}/projekt/${slug}/` })),
	];
}
