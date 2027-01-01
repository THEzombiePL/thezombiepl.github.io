import { ExternalLink } from 'lucide-react';

export function ProjectPreview({ url, title }: { url: string; title: string }) {
	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-xl font-semibold">{title}</h2>
				<a
					href={url}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
				>
					Otwórz w nowej karcie
					<ExternalLink className="size-4" aria-hidden />
				</a>
			</div>
			<iframe
				src={url}
				title={`Podgląd projektu ${title}`}
				loading="lazy"
				className="hidden h-[75vh] min-h-128 w-full rounded-xl border md:block"
			/>
		</div>
	);
}
