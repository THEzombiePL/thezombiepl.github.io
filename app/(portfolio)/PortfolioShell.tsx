import { ArrowUpRight } from 'lucide-react';
import localFont from 'next/font/local';
import Link from 'next/link';
import { FaGithub } from 'react-icons/fa6';
import { SkinPart } from '@/components/SkinPart';
import { externalLink } from '@/lib/externalLink';
import base from './design.module.css';
import mix from './mix.module.css';
import s from './studio.module.css';

const font = localFont({
	src: './public-sans.woff2',
	weight: '100 900',
	variable: '--mix-font',
});

export function PortfolioShell({
	children,
	contactHref,
}: {
	children: React.ReactNode;
	contactHref: string;
}) {
	return (
		<div className={`${base.site} ${font.variable} ${mix.mix} ${s.studio}`}>
			<header className={s.header}>
				<Link href="/" className={mix.brand}>
					<div className={mix.head} aria-hidden="true">
						<SkinPart origin={[0, 0]} outer={[32, 0]} width={8} height={8} depth={8} />
					</div>
					THEzombiePL
				</Link>
				<nav aria-label="Nawigacja główna">
					<Link href={'/#projects'}>Projekty</Link>
					<Link href={'/#about'}>O mnie</Link>
					<Link href={contactHref}>Kontakt</Link>
				</nav>
				<a
					{...externalLink}
					href="https://github.com/THEzombiePL"
					aria-label="GitHub"
					className={s.github}
				>
					<FaGithub size={19} />
					<span>GitHub</span>
					<ArrowUpRight size={16} />
				</a>
			</header>
			{children}
		</div>
	);
}
