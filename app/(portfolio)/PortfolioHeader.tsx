'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { FaGithub } from 'react-icons/fa6';
import { SkinPart } from '@/components/SkinPart';
import { type SectionSpyEntry, useScrollSpy } from '@/hooks/useScrollSpy';
import { externalLink } from '@/lib/externalLink';
import { scrollToSection } from '@/lib/scrollToSection';
import mix from './mix.module.css';
import s from './studio.module.css';

const HOME_SECTIONS: SectionSpyEntry[] = [
	{ id: 'featured', navId: 'projects' },
	{ id: 'projects', navId: 'projects' },
	{ id: 'about', navId: 'about' },
	{ id: 'contact', navId: 'contact' },
];

const CONTACT_ONLY: SectionSpyEntry[] = [{ id: 'contact', navId: 'contact' }];

export function PortfolioHeader({ contactHref }: { contactHref: string }) {
	const pathname = usePathname();
	const isHome = pathname === '/' || pathname === '';
	const isProject = pathname.startsWith('/projekt/');
	const [floating, setFloating] = useState(false);

	useEffect(() => {
		const update = () => {
			const next = window.scrollY > 24;
			setFloating((prev) => (prev === next ? prev : next));
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	}, []);

	const spySections = useMemo(() => {
		if (isHome) return HOME_SECTIONS;
		if (contactHref === '#contact') return CONTACT_ONLY;
		return [];
	}, [isHome, contactHref]);

	const spied = useScrollSpy(spySections);
	const active = spied ?? (isProject ? 'projects' : null);

	const navItems = [
		{
			id: 'projects',
			targetId: 'featured',
			label: 'Projekty',
			href: '/#featured',
			local: isHome,
		},
		{ id: 'about', targetId: 'about', label: 'O mnie', href: '/#about', local: isHome },
		{
			id: 'contact',
			targetId: 'contact',
			label: 'Kontakt',
			href: contactHref,
			local: contactHref === '#contact',
		},
	];

	return (
		<>
			<div className={s.headerSpace} aria-hidden="true" />
			<div className={s.headerDock} data-floating={floating}>
				<header className={s.header} data-site-header-bar="">
					<Link href="/" className={mix.brand}>
						<div className={mix.head} aria-hidden="true">
							<SkinPart
								origin={[0, 0]}
								outer={[32, 0]}
								width={8}
								height={8}
								depth={8}
							/>
						</div>
						THEzombiePL
					</Link>
					<nav aria-label="Nawigacja główna">
						{navItems.map((item) => {
							const isActive = active === item.id;
							return (
								<Link
									key={item.id}
									href={item.href}
									className={s.navLink}
									data-active={isActive || undefined}
									aria-current={isActive ? 'location' : undefined}
									onClick={(e) => {
										if (item.local) {
											e.preventDefault();
											scrollToSection(item.targetId);
										}
									}}
								>
									{item.label}
								</Link>
							);
						})}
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
			</div>
		</>
	);
}
