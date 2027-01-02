import { BackgroundGrid } from '@/components/BackgroundGrid';
import { Footer } from '@/components/footer/Footer';
import { Header } from '@/components/header/Header';

export const metadata = { robots: { index: false } };

export default function ClassicLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Header />
			<BackgroundGrid />
			<div className="pt-12 sm:pt-14 md:pt-16">{children}</div>
			<Footer />
		</>
	);
}
