import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SkinPart } from '@/components/SkinPart';
import { PortfolioShell } from './(portfolio)/PortfolioShell';
import s from './not-found.module.css';

export const metadata = { title: '404 · Nie znaleziono strony' };

export default function NotFound() {
	return (
		<PortfolioShell contactHref="/#contact">
			<main className={s.missing}>
				<div className={s.code} aria-hidden="true">
					4
					<div className={s.orbit}>
						<SkinPart
							className={s.head}
							origin={[0, 0]}
							outer={[32, 0]}
							width={8}
							height={8}
							depth={8}
						/>
						<div className={s.halo}>
							<i />
							<i />
							<i />
						</div>
					</div>
					4
				</div>
				<h1>
					<span className="sr-only">404 – </span>Nie znaleziono strony
				</h1>
				<p>Sprawdź adres lub wróć do portfolio.</p>
				<div className={s.links}>
					<Link href="/">
						<ArrowLeft size={19} />
						Strona główna
					</Link>
					<Link href="/#projects">
						Zobacz projekty
						<ArrowUpRight size={18} />
					</Link>
				</div>
			</main>
		</PortfolioShell>
	);
}
