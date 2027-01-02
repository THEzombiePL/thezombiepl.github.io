import {
	actionRow,
	assertValidComponentEmbed,
	ButtonStyle,
	button,
	componentEmbed,
	container,
	mediaGallery,
	section,
	separator,
	textDisplay,
	thumbnail,
} from '@cordkit/core';
import type { Project } from '@/lib/mdx';
import { previewData } from '@/lib/portfolioMetadata';

function json(value: unknown) {
	return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function link(label: string, url: string) {
	return button({ label, url, style: ButtonStyle.Link });
}

export function PagePreview({ project }: { project?: Project }) {
	const { base, url, image, alt, description } = previewData(project);
	const avatar = `${base}/images/thezombiepl.webp`;
	const author = {
		'@type': 'Person',
		name: 'THEzombiePL',
		jobTitle: 'Fullstack developer',
		url: `${base}/`,
		image: avatar,
		sameAs: ['https://github.com/THEzombiePL'],
	};
	const schema = {
		'@context': 'https://schema.org',
		'@type': project ? 'WebPage' : 'ProfilePage',
		name: project?.title ?? author.name,
		description,
		url,
		image,
		inLanguage: 'pl',
		mainEntity: project
			? {
					'@type': 'CreativeWork',
					name: project.title,
					description,
					author,
					image,
					url: project.demo ?? url,
				}
			: author,
	};

	const links = project
		? [link('Zobacz projekt', url)]
		: [
				link('Projekty', `${url}#projects`),
				link('O mnie', `${url}#about`),
				link('Kontakt', `${url}#contact`),
			];
	if (project?.preview && project.preview !== project.demo)
		links.push(link(project.previewTitle ?? 'Podgląd', project.preview));
	else if (project?.docs) links.push(link('Dokumentacja', project.docs));
	else if (project?.demo) links.push(link('Strona projektu', project.demo));
	if (project?.repo) links.push(link('GitHub', project.repo));

	const heading = project?.title ?? 'Boty na Discorda i aplikacje webowe';
	const intro =
		project?.summary ??
		project?.description ??
		'Zajrzyj do panelu ZombieBota, ułóż wiadomość w CordKit Studio albo sprawdź, jak działa Anti-VPN API.';
	const tech = project?.tech.slice(0, 4) ?? ['TypeScript', 'React', 'Next.js', 'Node.js'];
	const embed = componentEmbed(
		container({
			accentColor: 0x85f3cb,
			components: [
				section({
					components: [
						textDisplay(
							`-# THEzombiePL · ${project ? 'Projekty' : 'Fullstack developer'}\n## ${heading}\n${intro}`,
						),
					],
					accessory: thumbnail({ media: { url: avatar }, description: 'THEzombiePL' }),
				}),
				textDisplay(`-# **${tech.join('** · **')}**`),
				mediaGallery({
					items: [
						{
							media: { url: image },
							description: alt,
						},
					],
				}),
				separator(),
				actionRow(links),
			],
		}),
	);
	assertValidComponentEmbed(embed);
	return (
		<>
			<script id="discord:component-embed" type="application/json">
				{json(embed)}
			</script>
			<script type="application/ld+json">{json(schema)}</script>
		</>
	);
}
