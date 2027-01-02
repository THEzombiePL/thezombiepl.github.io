import { projectMetadata, projectPaths } from '@/lib/portfolioMetadata';
import ProjectDetail from '../../ProjectDetail';
export const generateStaticParams = projectPaths;
export const generateMetadata = projectMetadata;
export default function Page({ params }: { params: Promise<{ slug: string }> }) {
	return <ProjectDetail params={params} />;
}
