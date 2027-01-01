import Image from 'next/image';
import Link from 'next/link';
import { ProjectStatus } from '@/components/pages/projects/ProjectStatus';
import { TechCover } from '@/components/TechCover';
import { Badge } from '@/components/ui/badge';
import { withBasePath } from '@/lib/basePath';
import type { Project } from '@/lib/mdx';

export function ProjectCard({ slug, title, description, status, tech, hero, featured }: Project) {
	const logoBackground: Record<string, string> = {
		h2pbot: 'bg-linear-to-tr from-[#102954] to-[#1d3672]',
		cordkit: 'bg-[#01041b]',
	};
	return (
		<Link
			href={`/projekt/${slug}`}
			prefetch={false}
			className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
		>
			<div
				className={`relative aspect-video overflow-hidden border-b border-border/50 ${logoBackground[slug] ?? 'bg-muted/40'}`}
			>
				{hero ? (
					<Image
						src={withBasePath(hero.src)}
						alt={hero.caption ?? title}
						fill
						unoptimized={hero.src.endsWith('.svg')}
						sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
						className={
							logoBackground[slug]
								? 'object-contain [mask-image:linear-gradient(to_right,transparent_22%,black_32%,black_68%,transparent_78%)]'
								: hero.type === 'logo'
									? 'object-cover object-[50%_60%]'
									: 'object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105'
						}
					/>
				) : (
					<TechCover tech={tech} />
				)}
			</div>
			<div className="flex flex-1 flex-col gap-3 p-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h3 className="text-xl font-semibold leading-tight tracking-tight">{title}</h3>
					<ProjectStatus status={status} />
				</div>
				{featured && <span className="text-xs text-primary">Wyróżniony</span>}
				<p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
				<div className="mt-auto flex flex-wrap gap-2 pt-2">
					{tech.slice(0, 3).map((t) => (
						<Badge
							key={t}
							variant="outline"
							className="max-w-full whitespace-normal text-xs font-medium"
						>
							{t}
						</Badge>
					))}
				</div>
			</div>
		</Link>
	);
}
