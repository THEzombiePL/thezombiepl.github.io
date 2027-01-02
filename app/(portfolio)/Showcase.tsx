'use client';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import { withBasePath } from '@/lib/basePath';
import { externalLink } from '@/lib/externalLink';
import s from './mix.module.css';
import { MotionContext } from './Stage';

const slideDuration = 8000;

interface Work {
	slug: string;
	title: string;
	url?: string;
}
const posters: Record<
	string,
	{
		title: string[];
		text: string;
		art: string;
		width: number;
		height: number;
		alt: string;
		logo?: string;
		action: string;
	}
> = {
	zombiebot: {
		title: ['Bot na', 'Discorda.'],
		text: 'W panelu ZombieBota ustawisz powitania, automatyczne role i poziomy XP. Możesz też organizować konkursy i chronić serwer przed rajdami.',
		art: 'zombiebot-panel',
		width: 1600,
		height: 900,
		alt: 'Wybór serwera w panelu ZombieBota',
		logo: 'zombiebot-logo',
		action: 'Strona bota',
	},
	cordkit: {
		title: ['Edytor', 'wiadomości.'],
		text: 'W CordKit Studio możesz ułożyć wiadomość z komponentów Discorda i sprawdzić, jak zobaczą ją użytkownicy na telefonie i komputerze.',
		art: 'cordkit-studio',
		width: 1600,
		height: 788,
		alt: 'Edytor CordKit Studio z podglądem wiadomości',
		logo: 'cordkit',
		action: 'Otwórz Studio',
	},
	bienieckiremonty: {
		title: ['Galeria', 'realizacji.'],
		text: 'Dla firmy Bieniecki Remonty przygotowałem stronę z panelem CMS. Właściciel może sam publikować zdjęcia i opisy kolejnych remontów.',
		art: 'bienieckiremonty',
		width: 1280,
		height: 631,
		alt: 'Strona główna firmy Bieniecki Remonty',
		action: 'Otwórz stronę',
	},
};

export function Showcase({ items }: { items: Work[] }) {
	const [index, set] = useState(0);
	const motion = useContext(MotionContext);
	const carousel = useRef<HTMLElement>(null);
	const [inView, setInView] = useState(false);
	const [paused, setPaused] = useState(false);
	const [hovering, setHovering] = useState(false);
	const [touching, setTouching] = useState(false);
	const rotating = motion && !paused && !hovering && !touching && inView && items.length > 1;
	const start = useRef<{ id: number; x: number; y: number; limit: number } | null>(null);
	useEffect(() => {
		const el = carousel.current;
		if (!el) return;
		let visible = false;
		const sync = () => setInView(visible && !document.hidden);
		const observer = new IntersectionObserver(
			([entry]) => {
				visible = entry.intersectionRatio >= 0.4;
				sync();
			},
			{ threshold: 0.4 },
		);
		observer.observe(el);
		document.addEventListener('visibilitychange', sync);
		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
		};
	}, []);
	useEffect(() => {
		let last: string | null;
		try {
			last = sessionStorage.getItem('portfolio-work');
		} catch {
			return;
		}
		const i = items.findIndex((p) => p.slug === last);
		if (i >= 0) set(i);
	}, [items]);
	function choose(n: number) {
		const i = (n + items.length) % items.length;
		set(i);
		try {
			sessionStorage.setItem('portfolio-work', items[i].slug);
		} catch {
			/* Storage may be disabled. */
		}
	}
	const advance = useEffectEvent(choose);
	useEffect(() => {
		if (!rotating) return;
		const timeout = window.setTimeout(() => advance(index + 1), slideDuration);
		return () => window.clearTimeout(timeout);
	}, [index, rotating]);
	const current = items[index];
	if (!current) return null;

	function position(i: number) {
		if (i === index) return 'current';
		return (i + 1) % items.length === index ? 'previous' : 'next';
	}
	return (
		<section
			ref={carousel}
			className={s.showcase}
			onPointerEnter={(e) => setHovering(e.pointerType === 'mouse')}
			onPointerLeave={() => setHovering(false)}
			onTouchStart={() => setTouching(true)}
			onTouchEnd={() => setTouching(false)}
			onTouchCancel={() => setTouching(false)}
			onFocus={(e) => {
				if (e.target.matches(':focus-visible') && !e.target.hasAttribute('data-autoplay')) {
					setPaused(true);
				}
			}}
			data-work={current.slug}
			aria-label="Wybrane realizacje"
			aria-roledescription="karuzela"
		>
			<div className={s.controls}>
				<fieldset
					aria-label="Wybór realizacji"
					onKeyDown={(e) => {
						const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
						if (!d) return;
						e.preventDefault();
						const n = (index + d + items.length) % items.length;
						choose(n);
						e.currentTarget.querySelectorAll('button')[n].focus();
					}}
				>
					{items.map(({ slug, title }, i) => (
						<button
							type="button"
							key={slug}
							onClick={() => choose(i)}
							aria-label={title}
							aria-pressed={i === index}
						>
							<Image
								src={withBasePath(
									`/images/${posters[slug].logo ?? posters[slug].art}.webp`,
								)}
								width={48}
								height={48}
								sizes="48px"
								alt=""
								draggable={false}
							/>
							<span>{title}</span>
						</button>
					))}
				</fieldset>
				<div className={s.arrows}>
					{motion && items.length > 1 && (
						<button
							data-autoplay=""
							className={s.autoplay}
							type="button"
							aria-label={
								paused
									? 'Wznów automatyczną zmianę slajdów'
									: 'Wstrzymaj automatyczną zmianę slajdów'
							}
							onClick={() => {
								if (paused) setHovering(false);
								setPaused(!paused);
							}}
						>
							{paused ? <Play size={18} /> : <Pause size={18} />}
						</button>
					)}
					<span aria-hidden="true" className={s.count}>
						{String(index + 1).padStart(2, '0')}{' '}
						<span>/ {String(items.length).padStart(2, '0')}</span>
					</span>
					<button
						className={s.arrow}
						type="button"
						aria-label="Poprzednia realizacja"
						onClick={() => choose(index - 1)}
					>
						<ArrowLeft />
					</button>
					<button
						className={s.arrow}
						type="button"
						aria-label="Następna realizacja"
						onClick={() => choose(index + 1)}
					>
						<ArrowRight />
					</button>
				</div>
			</div>
			<div className={s.hero}>
				<div className={s.slides} aria-live={rotating ? 'off' : 'polite'}>
					{items.map(({ slug, title, url }, i) => {
						const slide = posters[slug];
						return (
							<article
								className={s.words}
								key={slug}
								aria-roledescription="slajd"
								aria-label={`${title}, ${i + 1} z ${items.length}`}
								data-position={position(i)}
								aria-hidden={i !== index}
								inert={i !== index}
							>
								<div>
									<span className={s.mobileTitle}>{title}</span>
									<h2 className={s.headline}>
										{slide.title[0]}
										<br />
										{slide.title[1]}
									</h2>
								</div>
								<p>{slide.text}</p>
								<div className={s.actions}>
									<Link href={`/projekt/${slug}/`}>Zobacz projekt</Link>
									{url && (
										<a {...externalLink} href={url}>
											{slide.action} <ArrowUpRight size={17} />
										</a>
									)}
								</div>
							</article>
						);
					})}
				</div>

				<div
					className={s.stage}
					data-screen=""
					onPointerDown={(e) => {
						if (!e.isPrimary || e.button !== 0) return;
						start.current = {
							id: e.pointerId,
							x: e.clientX,
							y: e.clientY,
							limit: e.currentTarget.clientWidth * 0.12,
						};
						e.currentTarget.setPointerCapture(e.pointerId);
					}}
					onPointerMove={(e) => {
						const origin = start.current;
						if (origin?.id !== e.pointerId) return;
						const dx = e.clientX - origin.x;
						const { limit } = origin;
						e.currentTarget.dataset.dragging = '';
						e.currentTarget.style.setProperty(
							'--drag',
							`${Math.max(-limit, Math.min(limit, dx))}px`,
						);
					}}
					onPointerUp={(e) => {
						const origin = start.current;
						if (origin?.id !== e.pointerId) return;
						const dx = e.clientX - origin.x;
						if (Math.abs(dx) > Math.max(36, Math.abs(e.clientY - origin.y)))
							choose(index + (dx < 0 ? 1 : -1));
					}}
					onLostPointerCapture={(e) => {
						start.current = null;
						delete e.currentTarget.dataset.dragging;
						e.currentTarget.style.removeProperty('--drag');
					}}
				>
					<div className={s.frame}>
						{items.map(({ slug }, i) => {
							const slide = posters[slug];
							return (
								<Image
									key={slug}
									className={s.screen}
									draggable={false}
									data-position={position(i)}
									aria-hidden={i !== index}
									src={withBasePath(`/images/${slide.art}.webp`)}
									width={slide.width}
									height={slide.height}
									sizes="(max-width: 800px) 90vw, 55vw"
									alt={slide.alt}
									loading="eager"
								/>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}
