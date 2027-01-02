import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { getMetadataBase } from '@/lib/siteUrl';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
});

export const viewport: Viewport = {
	colorScheme: 'dark',
	themeColor: '#071413',
	width: 'device-width',
	initialScale: 1,
};

export const metadata: Metadata = {
	metadataBase: getMetadataBase(),
	title: {
		default: 'THEzombiePL',
		template: '%s · THEzombiePL',
	},

	description:
		'THEzombiePL – programista, twórca aplikacji webowych, backendów oraz botów Discord.',

	openGraph: {
		type: 'website',
		siteName: 'THEzombiePL',
	},

	twitter: {
		card: 'summary_large_image',
	},
	verification: {
		google: 'Q_E3q-5jpffy2K-pqxdYB8U3K9uQ6YgDxaFXPxu1G34',
	},
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="pl" className="dark">
			<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				{children}
			</body>
		</html>
	);
}
