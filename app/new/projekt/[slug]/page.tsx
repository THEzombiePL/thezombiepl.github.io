import { withBasePath } from '@/lib/basePath';

export { projectPaths as generateStaticParams } from '@/lib/portfolioMetadata';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const url = withBasePath(`/projekt/${(await params).slug}/`);
	return (
		<>
			<meta httpEquiv="refresh" content={`0;url=${url}`} />
			<a href={url}>Przejdź do projektu</a>
		</>
	);
}
