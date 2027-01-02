import type { Metadata } from 'next';
import { getAllProjects, getProjectBySlug, type Project } from './mdx';
import { getMetadataBase } from './siteUrl';

const base = getMetadataBase().href.replace(/\/$/, '');

export function previewData(project?: Project) {
	const title = project
		? `${project.title} · THEzombiePL`
		: 'THEzombiePL – Fullstack developer | Boty Discord i aplikacje webowe';
	const description =
		project?.description ??
		'Tworzę boty na Discorda, strony dla firm i publiczne API. Zobacz, jak działają ZombieBot, CordKit Studio i moje pozostałe projekty.';
	const url = project ? `${base}/projekt/${project.slug}/` : `${base}/`;
	const image = project ? `${base}/og/projects/${project.slug}.png` : `${base}/og/home.png`;
	const alt = project
		? `${project.title} – ${project.summary ?? description}`
		: 'THEzombiePL – tworzę boty i aplikacje. Pikselowy awatar z Minecrafta.';
	return { title, description, url, image, alt, base };
}

function metadataFor(project?: Project): Metadata {
	const { title, description, url, image, alt } = previewData(project);
	return {
		title: { absolute: title },
		description,
		alternates: { canonical: url },
		openGraph: {
			type: 'website',
			siteName: 'THEzombiePL',
			locale: 'pl_PL',
			url,
			title,
			description,
			images: [{ url: image, width: 1200, height: 630, type: 'image/png', alt }],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [{ url: image, alt }],
		},
	};
}

export const homeMetadata = metadataFor();

export function projectPaths() {
	return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function projectMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const project = getProjectBySlug((await params).slug);
	return project ? metadataFor(project) : {};
}
