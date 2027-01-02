import { ArrowUpRight, GitFork, Star } from 'lucide-react';
import Image from 'next/image';
import { withBasePath } from '@/lib/basePath';
import { externalLink } from '@/lib/externalLink';
import type { Project } from '@/lib/mdx';
import mix from './mix.module.css';
import n from './new.module.css';

export const summaries: Record<string, string> = {
	zombiebot: 'Automatyzuje role, moderację, konkursy i obsługę zgłoszeń na Discordzie.',
	cordkit:
		'Pomaga programistom budować, sprawdzać i wyświetlać wiadomości Discord Components V2.',
	bienieckiremonty:
		'Pozwala właścicielowi firmy publikować zdjęcia remontów i opisy prac bez edycji kodu.',
	'anti-vpn-api':
		'Sprawdza jednym zapytaniem, czy adres IP należy do sieci VPN, proxy lub centrum danych.',
	'anti-vpn-list':
		'Dostarcza zakresy CIDR do lokalnego sprawdzania adresów IP bez połączenia z API.',
	h2pbot: 'Obsługuje zgłoszenia i konkursy oraz blokuje niechciane linki na serwerze Host2Play.',
	zguard: 'Sprawdza adres IP gracza przy logowaniu na serwery Minecraft z Paper lub Velocity.',
};
export function ProjectTitle({ project }: { project: Project }) {
	const labels = {
		rozwijany: 'Rozwijany',
		ukonczony: 'Ukończony',
		'w-trakcie': 'W trakcie',
		'w-przygotowaniu': 'W przygotowaniu',
	};
	return (
		<h3 className={n.title}>
			{project.title}
			<small data-status={project.status}>{labels[project.status]}</small>
		</h3>
	);
}

async function counts(url: string, first: string, second: string) {
	try {
		const response = await fetch(url, {
			signal: AbortSignal.timeout(3500),
		});
		if (!response.ok) return;
		const data = await response.json();
		if (!Number.isSafeInteger(data[first]) || !Number.isSafeInteger(data[second])) return;
		return [first, second].map((key) => data[key].toLocaleString('pl-PL') as string);
	} catch {
		return undefined;
	}
}

export async function RepoStats({ url }: { url: string }) {
	const stats = await counts(
		`https://api.github.com/repos${new URL(url).pathname}`,
		'stargazers_count',
		'forks_count',
	);
	return (
		stats && (
			<small className={n.stats} title="Stan przy ostatniej publikacji">
				<Star size={16} aria-label="Gwiazdki" /> {stats[0]}{' '}
				<GitFork size={16} aria-label="Forki" /> {stats[1]}
			</small>
		)
	);
}

function BotDashboardLink() {
	return (
		<a {...externalLink} href="https://zombiebot.pl/dashboard">
			Otwórz panel <ArrowUpRight size={19} />
		</a>
	);
}

export function InsideProjects({ kit }: { kit: Project }) {
	return (
		<section className={n.story}>
			<div className={mix.bound}>
				<h2>Jak to działa od środka?</h2>
				<div className={n.pair}>
					<article>
						<strong>
							<Image
								src={withBasePath('/images/zombiebot-logo.webp')}
								width={42}
								height={42}
								alt=""
							/>
							ZombieBot
						</strong>
						<h3>Jak bot wykrywa oszustwa?</h3>
						<p>
							Link do fałszywej strony może trafić na serwer jako tekst lub obraz.
							ZombieBot odczytuje tekst z obrazów za pomocą OCR, a moduł AntiScam
							sprawdza znalezione adresy.
						</p>
						<div className={mix.cta}>
							<BotDashboardLink />
						</div>
					</article>
					<article>
						<strong>
							<Image
								src={withBasePath('/images/cordkit.webp')}
								width={42}
								height={42}
								alt=""
							/>
							CordKit
						</strong>
						<h3>Co sprawdza edytor wiadomości?</h3>
						<p>
							CordKit sprawdza układ i limity komponentów Discord Components V2, zanim
							wyślesz wiadomość. W Studio podgląd w React pokazuje, jak tekst i
							przyciski ułożą się na ekranie.
						</p>
						<div className={mix.cta}>
							{kit.preview && (
								<a {...externalLink} href={kit.preview}>
									Wypróbuj Studio <ArrowUpRight size={19} />
								</a>
							)}
							{kit.docs && (
								<a {...externalLink} href={kit.docs}>
									Dokumentacja <ArrowUpRight size={19} />
								</a>
							)}
						</div>
					</article>
				</div>
			</div>
		</section>
	);
}

export function BotStory() {
	return (
		<section className={n.detail}>
			<div className={n.columns}>
				<div>
					<strong className={n.label}>ZombieBot</strong>
					<h2>Co dzieje się po zmianie ustawień?</h2>
					<p>
						Panel zapisuje ustawienia przez REST API. WebSocket pozwala panelowi i
						botowi wymieniać zdarzenia na bieżąco. Moduł AntiScam sprawdza podejrzane
						linki, a dzięki OCR odczytuje też tekst z obrazów.
					</p>
					<div className={mix.cta}>
						<BotDashboardLink />
					</div>
				</div>

				<div className={n.flow}>
					{[
						['Panel WWW', 'Konfiguracja serwera'],
						['REST API i WebSocket', 'Ustawienia i zdarzenia'],
						['Bot na Discordzie', 'Moderacja i automatyzacja'],
					].map(([name, desc]) => (
						<div key={name}>
							<b>{name}</b>
							{desc}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

const tools = [
	['Frontend', 'React, Next.js, TypeScript, Tailwind CSS'],
	['Backend', 'Node.js, Bun, Fastify, Elysia, discord.js'],
	['Dane', 'PostgreSQL, MongoDB, Redis, Drizzle ORM'],
	['Infrastruktura', 'Docker, GitHub Actions'],
];
export function Toolbox() {
	return (
		<section className={mix.split}>
			<h2>Technologie i narzędzia</h2>
			<dl className={n.tools}>
				{tools.map(([name, stack]) => (
					<div key={name}>
						<dt>{name}</dt>
						<dd>{stack}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
