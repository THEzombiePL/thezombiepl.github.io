import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { FaGithub } from 'react-icons/fa6';
import { SkinPart } from '@/components/SkinPart';
import { withBasePath } from '@/lib/basePath';
import { externalLink } from '@/lib/externalLink';
import { getAllProjects } from '@/lib/mdx';
import { AboutSkin } from './AboutSkin';
import mix from './mix.module.css';
import { InsideProjects, ProjectTitle, RepoStats, summaries, Toolbox } from './NewSections';
import n from './new.module.css';
import { PagePreview } from './PagePreview';
import { ScrollPreviews } from './ScrollPreviews';
import { Showcase } from './Showcase';
import { Stage } from './Stage';
import s from './studio.module.css';

export default function Home() {
	const projects = getAllProjects();
	const works = projects
		.filter((p) => ['zombiebot', 'cordkit', 'bienieckiremonty'].includes(p.slug))
		.map(({ slug, title, demo, preview }) => ({ slug, title, url: preview ?? demo }));
	const guard = projects.find((p) => p.slug === 'zguard');
	const kit = projects.find((p) => p.slug === 'cordkit');
	const api = projects.find((p) => p.slug === 'anti-vpn-api');
	const web = projects.find((p) => p.slug === 'bienieckiremonty');

	return (
		<main className={[mix.page, n.preview].join(' ')}>
			<PagePreview />
			<Stage>
				<section className={s.open} data-intro="">
					<div className={s.copy}>
						<div className={s.role}>Fullstack developer</div>
						<h1>
							Tworzę boty
							<br />i <span>aplikacje.</span>
						</h1>
						<p>
							Buduję narzędzia dla społeczności Discorda, strony dla firm i publiczne
							API. Od projektu interfejsu po wdrożenie na własnym serwerze.
						</p>
						<div className={s.links}>
							<a href="#featured">
								Zobacz projekty <ArrowDown size={18} />
							</a>
							<a href="#contact">
								Kontakt <ArrowUpRight size={18} />
							</a>
						</div>
					</div>
					<div data-avatar="" className={s.avatar} aria-hidden="true">
						<div className={s.staticHead}>
							<SkinPart
								origin={[0, 0]}
								outer={[32, 0]}
								width={8}
								height={8}
								depth={8}
							/>
						</div>
					</div>
				</section>
				<div id="featured" className={s.featured}>
					<Showcase items={works} />
				</div>
			</Stage>
			<div className={mix.bound}>
				<section id="projects" className={mix.index}>
					<h2>Wszystkie projekty</h2>
					{projects.map((p) => (
						<Link className={mix.row} key={p.slug} href={`/projekt/${p.slug}/`}>
							{p.hero && (
								<Image
									alt=""
									width={96}
									height={76}
									unoptimized={p.hero.src.endsWith('.svg')}
									src={withBasePath(
										p.slug === 'zombiebot'
											? '/images/zombiebot-logo.webp'
											: p.slug === 'anti-vpn-list'
												? '/images/antivpn-list-release.webp'
												: p.hero.src,
									)}
									style={{ background: p.hero.background }}
								/>
							)}
							<div className={mix.summary}>
								<ProjectTitle project={p} />
								<span>{summaries[p.slug] || p.summary || p.description}</span>
							</div>
							<div className={mix.tech} data-preview-tags="">
								{p.tech.slice(0, 3).map((tech) => (
									<span key={tech}>{tech}</span>
								))}
							</div>
							<ArrowUpRight />
						</Link>
					))}
				</section>
			</div>
			{kit && projects.some((p) => p.slug === 'zombiebot') ? (
				<InsideProjects kit={kit} />
			) : (
				kit && (
					<section className={mix.focus}>
						<div className={mix.bound}>
							<div>
								<h2>Jak powstaje wiadomość?</h2>
								<p>
									W edytorze CordKit Studio po lewej układasz tekst, przyciski i
									inne elementy. Po prawej ustawiasz ich właściwości. Pośrodku od
									razu widzisz wynik.
								</p>
								<div className={mix.cta}>
									<a {...externalLink} href={kit.preview}>
										Wypróbuj Studio <ArrowUpRight size={19} />
									</a>
								</div>
							</div>
							<Image
								src={withBasePath('/images/cordkit-studio.webp')}
								width={1600}
								height={788}
								alt="Układ paneli w CordKit Studio"
								sizes="(max-width:800px) 90vw, 60vw"
							/>
						</div>
					</section>
				)
			)}
			<div className={mix.bound}>
				{web?.images?.length && (
					<section className={mix.web}>
						<h2>Od galerii do szczegółów</h2>
						<p>
							Na stronie Bieniecki Remonty klient wybiera wnętrze, a potem ogląda
							zdjęcia i zakres prac z konkretnej realizacji.
						</p>
						<ScrollPreviews>
							{web.images
								.slice()
								.reverse()
								.map((image) => (
									<Link href={`/projekt/bienieckiremonty/`} key={image.src}>
										<Image
											width={1280}
											height={720}
											src={withBasePath(image.src)}
											alt={
												image.src.includes('-home')
													? 'Strona główna firmy'
													: 'Galeria remontu w Kłodzku'
											}
											sizes="(max-width:720px) 88vw, 42vw"
										/>
									</Link>
								))}
						</ScrollPreviews>
					</section>
				)}
				{api && (
					<section className={mix.split}>
						<h2>Sprawdzanie adresów IP</h2>
						<div>
							<p>
								Do pojedynczych zapytań przygotowałem Anti‑VPN API. Jeśli aplikacja
								ma działać bez zewnętrznych zapytań, może korzystać z lokalnej kopii
								listy CIDR.
							</p>
							<div className={mix.cta}>
								<a {...externalLink} href={api.docs}>
									Dokumentacja API <ArrowUpRight size={19} />
								</a>
								{projects.some((p) => p.slug === 'anti-vpn-list') && (
									<Link href={`/projekt/anti-vpn-list/`}>
										Lista CIDR <ArrowRight size={19} />
									</Link>
								)}
							</div>
						</div>
					</section>
				)}
				{guard?.hero && (
					<section className={mix.guard}>
						<Image
							width={960}
							height={540}
							src={withBasePath(guard.hero.src)}
							unoptimized
							alt="Tarcza ZGuard"
						/>
						<div>
							<h2>ZGuard</h2>
							<p>
								W Minecrafcie wykorzystuję Anti‑VPN API przy logowaniu gracza.
								Plugin sprawdza adres IP w tle, żeby serwer mógł w tym czasie
								obsługiwać pozostałych graczy.
							</p>
							<div className={mix.cta}>
								<Link href={`/projekt/zguard/`}>
									Zobacz plugin <ArrowRight size={19} />
								</Link>
							</div>
						</div>
					</section>
				)}
				<section className={`${mix.split} ${mix.about}`} id="about">
					<div className={mix.identity}>
						<AboutSkin />
						<h2>
							Tu
							<br />
							THEzombiePL.
						</h2>
					</div>
					<div>
						<p>
							Tworzę narzędzia dla osób, które prowadzą społeczności na Discordzie. W
							ZombieBocie pomagam im zarządzać serwerem, a w CordKit Studio pozwalam
							sprawdzić wiadomość przed wysłaniem.
						</p>
						<p>
							Pracuję nad całym projektem. Projektuję interfejs, piszę API i
							konfiguruję wdrożenie w Dockerze. Na tej stronie używam własnej
							biblioteki CordKit do generowania podglądów linków na Discordzie.
						</p>
					</div>
				</section>
				<Toolbox />
				<section className={mix.split}>
					<h2>Otwarte repozytoria</h2>
					<div className={mix.sources}>
						{projects
							.filter((p) => p.repo)
							.map((p) => (
								<a key={p.slug} {...externalLink} href={p.repo}>
									<FaGithub size={22} /> {p.title}{' '}
									{p.repo && <RepoStats url={p.repo} />}{' '}
									<ArrowUpRight size={20} />
								</a>
							))}
					</div>
				</section>
			</div>
		</main>
	);
}
