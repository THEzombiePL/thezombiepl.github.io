import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { FaDiscord, FaGithub } from 'react-icons/fa6';
import { externalLink } from '@/lib/externalLink';
import { BackToTop } from './BackToTop';
import mix from './mix.module.css';
import { PortfolioShell } from './PortfolioShell';
import s from './studio.module.css';

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
	const year = new Date().getFullYear();

	return (
		<PortfolioShell contactHref="#contact">
			{children}
			<footer className={s.contact} id="contact">
				<div className={mix.bound}>
					<div>
						<h2>Masz pomysł na projekt?</h2>
						<a className={s.email} href="mailto:kontakt@zombiebot.pl">
							kontakt@zombiebot.pl <ArrowUpRight />
						</a>
					</div>
					<div className={s.socials}>
						<a {...externalLink} href="https://discord.com/users/617421492744880159">
							<FaDiscord /> Discord <ArrowUpRight />
						</a>
						<a {...externalLink} href="https://github.com/THEzombiePL">
							<FaGithub /> GitHub <ArrowUpRight />
						</a>
					</div>
				</div>
				<div className={`${mix.bound} ${s.footerBar}`}>
					<span>© {year} THEzombiePL</span>
					<nav aria-label="Stopka" className={s.footerLinks}>
						<Link href="/#featured">Projekty</Link>
						<Link href="/#about">O mnie</Link>
						<BackToTop className={s.backToTop} />
					</nav>
				</div>
			</footer>
		</PortfolioShell>
	);
}
