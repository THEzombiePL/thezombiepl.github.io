'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FaDiscord, FaEnvelope, FaServer } from 'react-icons/fa6';
import { externalLink } from '@/lib/externalLink';
import { FadeIn, RevealStagger, ScaleIn } from '../animations/Reveal';
import { LightRays } from '../LightRays';

export function Contact() {
	return (
		<section
			id="contact"
			className="relative overflow-hidden py-16 scroll-mt-16 md:py-28 md:scroll-mt-20"
		>
			<RevealStagger>
				<div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent" />
				<LightRays
					direction="up"
					color="var(--primary)"
					className="opacity-20"
					length="60vh"
					count={5}
				/>

				<div className="relative mx-auto max-w-4xl px-6 text-center">
					<FadeIn>
						<h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
							Zostańmy w <span className="text-primary">kontakcie</span>
						</h2>

						<p className="mx-auto mb-12 max-w-md text-muted-foreground">
							Masz pytanie lub propozycję współpracy? Odezwij się do mnie najszybciej
							przez Discorda lub mailowo.
						</p>
					</FadeIn>

					<div className="grid gap-4 sm:grid-cols-3">
						{/* DISCORD */}
						<ScaleIn>
							<ContactCard
								href="https://discord.com/users/617421492744880159"
								icon={<FaDiscord className="text-2xl" />}
								label="Discord"
								value="thezombiepl"
							/>
						</ScaleIn>

						{/* SERWER */}
						<ScaleIn>
							<ContactCard
								href="https://discord.gg/MsfFy8ZdJf"
								icon={<FaServer className="text-2xl" />}
								label="Serwer"
								value="GamingZone"
							/>
						</ScaleIn>

						{/* MAIL */}
						<ScaleIn>
							<ContactCard
								href="mailto:kontakt@zombiebot.pl"
								icon={<FaEnvelope className="text-2xl" />}
								label="Email"
								value="kontakt@zombiebot.pl"
							/>
						</ScaleIn>
					</div>
				</div>
			</RevealStagger>
		</section>
	);
}

function ContactCard({
	href,
	icon,
	label,
	value,
}: {
	href: string;
	icon: React.ReactNode;
	label: string;
	value: string;
}) {
	return (
		<motion.div
			whileHover={{ y: -4, scale: 1.02 }}
			whileTap={{ scale: 0.95 }}
			className="h-full"
		>
			<Link
				href={href}
				{...(href.startsWith('https://') ? externalLink : {})}
				className="group relative flex h-full flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 transition-all duration-300 hover:border-primary/30 hover:bg-primary/[0.03]"
			>
				<div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
					{icon}
				</div>
				<div className="flex flex-col">
					<span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
						{label}
					</span>
					<span className="text-sm font-medium text-foreground">{value}</span>
				</div>

				<div className="absolute inset-0 -z-10 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-20 bg-primary" />
			</Link>
		</motion.div>
	);
}
