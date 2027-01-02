import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypePrettyCode from 'rehype-pretty-code';
import { ProjectGallery } from '@/components/pages/projects/ProjectGallery';
import { ProjectPreview } from '@/components/pages/projects/ProjectPreview';
import { ProjectStatus } from '@/components/pages/projects/ProjectStatus';
import { ProjectTimeline } from '@/components/pages/projects/ProjectTimeline';
import { withBasePath } from '@/lib/basePath';
import { externalLink } from '@/lib/externalLink';
import { getAllProjects } from '@/lib/mdx';
import s from './design.module.css';
import { BotStory, RepoStats } from './NewSections';
import n from './new.module.css';
import { PagePreview } from './PagePreview';

type Props = { params: Promise<{ slug: string }> };
export default async function ProjectDetail({ params }: Props) {
	const { slug } = await params;
	const all = getAllProjects();
	const index = all.findIndex((p) => p.slug === slug);
	if (index < 0) notFound();
	const p = all[index],
		next = all[(index + 1) % all.length];
	const links = [
		[p.demo?.endsWith('/releases') ? 'Wydania' : 'Otwórz stronę', p.demo],
		['Dokumentacja', p.docs],
		...(p.slug === 'cordkit'
			? [
					['Wypróbuj Studio', p.preview],
					['npm', 'https://www.npmjs.com/package/@cordkit/core'],
				]
			: []),
	];
	return (
		<main className={`${s.wrap} ${s.detail}`}>
			<PagePreview project={p} />
			<Link className={s.back} href="/#projects">
				<ArrowLeft size={17} /> Wszystkie projekty
			</Link>
			<div className={s.lead}>
				<div>
					<ProjectStatus status={p.status} />
					<h1>
						{p.title}
						<span>.</span>
					</h1>
					<p>{p.description}</p>
					<div className={s.actions}>
						{links.map(
							([label, url]) =>
								url && (
									<a key={url} href={url} {...externalLink}>
										{label}
										<ArrowUpRight size={16} />
									</a>
								),
						)}
					</div>
				</div>
				{p.hero && (
					<div className={s.cover} style={{ background: p.hero.background }}>
						<Image
							src={withBasePath(p.hero.src)}
							unoptimized={p.hero.src.endsWith('.svg')}
							alt={p.hero.caption ?? p.title}
							fill
							sizes="(max-width: 860px) 100vw, 560px"
							className={
								p.hero.type === 'logo'
									? 'object-contain'
									: 'object-cover object-top'
							}
						/>
					</div>
				)}
			</div>
			{p.slug === 'zombiebot' && <BotStory />}
			{p.repo && (
				<a {...externalLink} className={n.repo} href={p.repo}>
					GitHub <RepoStats url={p.repo} />
					<ArrowUpRight size={18} />
				</a>
			)}{' '}
			<section className={s.scope}>
				<div>
					<h2>Technologie</h2>
					<div className={s.tags}>
						{p.tech.map((t) => (
							<span key={t}>{t}</span>
						))}
					</div>
				</div>
				{p.scope && (
					<div>
						<h2>Zakres prac</h2>
						<ul>
							{p.scope.map((item) => (
								<li key={item}>
									<Check size={17} />
									{item}
								</li>
							))}
						</ul>
					</div>
				)}
			</section>
			{p.preview && p.slug !== 'cordkit' && (
				<ProjectPreview url={p.preview} title={p.previewTitle ?? p.title} />
			)}
			{p.images?.length && <ProjectGallery images={p.images} />}
			{p.content.trim() && (
				<article className="prose prose-invert mx-auto w-full">
					<MDXRemote
						source={p.content}
						options={{
							mdxOptions: {
								rehypePlugins: [[rehypePrettyCode, { theme: 'monokai' }]],
							},
						}}
					/>
				</article>
			)}
			{p.timeline && <ProjectTimeline items={p.timeline} />}
			{all.length > 1 && (
				<Link className={s.next} href={`/projekt/${next.slug}/`}>
					<div>
						<div className={s.label}>Następny projekt</div>
						<h2>{next.title}</h2>
					</div>
					<ArrowRight size={32} />
				</Link>
			)}
		</main>
	);
}
