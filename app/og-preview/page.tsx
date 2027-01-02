import Image from 'next/image';
import { withBasePath } from '@/lib/basePath';
import { getAllProjects } from '@/lib/mdx';

export const metadata = { robots: { index: false } };

export default function OgPreviewPage() {
	const files = ['home.png', ...getAllProjects().map(({ slug }) => `projects/${slug}.png`)];

	return (
		<main className="container mx-auto px-6 py-16">
			<h1 className="mb-10 text-3xl font-bold">Podgląd grafik do udostępniania</h1>

			<div className="grid gap-10 md:grid-cols-2">
				{files.map((file) => (
					<div key={file} className="space-y-4">
						<p>
							{file === 'home.png'
								? 'Strona główna · Discord, Facebook, X i Open Graph'
								: file}
						</p>

						<div className="overflow-hidden rounded-xl border">
							<Image
								src={withBasePath(`/og/${file}`)}
								alt={file}
								width={1200}
								height={630}
								className="w-full h-auto"
								unoptimized
							/>
						</div>
					</div>
				))}
			</div>
		</main>
	);
}
