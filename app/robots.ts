import type { MetadataRoute } from 'next';
import { getMetadataBase } from '@/lib/siteUrl';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: '*', allow: '/' },
		sitemap: `${getMetadataBase().href.replace(/\/$/, '')}/sitemap.xml`,
	};
}
