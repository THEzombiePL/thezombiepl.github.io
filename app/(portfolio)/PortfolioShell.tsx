import localFont from 'next/font/local';
import base from './design.module.css';
import mix from './mix.module.css';
import { PortfolioHeader } from './PortfolioHeader';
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
			<PortfolioHeader contactHref={contactHref} />
			{children}
		</div>
	);
}
