import { getAllProjects, getProjectBySlug } from '@/lib/mdx';
import { ogTemplate } from '../ogTemplate';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
	return [
		{ path: ['home.png'] },
		...getAllProjects().map(({ slug }) => ({ path: ['projects', `${slug}.png`] })),
	];
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
	const { path } = await params;
	const project =
		path.length === 2 && path[0] === 'projects' && path[1].endsWith('.png')
			? getProjectBySlug(path[1].slice(0, -4))
			: undefined;
	if (!project && path.join('/') !== 'home.png') {
		return new Response(null, { status: 404 });
	}
	const image = await ogTemplate(project);
	return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
}
