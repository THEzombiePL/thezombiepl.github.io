import { withBasePath } from '@/lib/basePath';
export default function Page() {
	const url = withBasePath('/');
	return (
		<>
			<meta httpEquiv="refresh" content={`0;url=${url}`} />
			<a href={url}>Przejdź do portfolio</a>
		</>
	);
}
