'use client';
import {
	ArrowLeft,
	ArrowRight,
	Expand,
	ExternalLink,
	Minus,
	MoveHorizontal,
	Plus,
	X,
} from 'lucide-react';
import Image from 'next/image';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/basePath';
import s from './gallery.module.css';

type GalleryItem = { src: string; caption?: string };
type Point = { x: number; y: number };
const initial = { scale: 1, x: 0, y: 0 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value: number, max: number) => Math.max(-max, Math.min(max, value));

export function ProjectGallery({ images }: { images: GalleryItem[] }) {
	const [index, setIndex] = useState(0);
	const [open, setOpen] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	const image = useRef<HTMLImageElement>(null);
	const points = useRef(new Map<number, Point>());
	const start = useRef<Point | null>(null);
	const lastTap = useRef(0);
	const [view, setView] = useState(initial);
	const multiple = images.length > 1;
	const item = images[index];

	function select(i: number) {
		points.current.clear();
		start.current = null;
		lastTap.current = 0;
		setView(initial);
		setIndex((i + images.length) % images.length);
	}
	function show(i: number) {
		select(i);
		dialog.current?.showModal();
		setOpen(true);
		window.history.pushState({ gallery: true }, '');
	}
	useEffect(() => {
		if (!open) return;
		const previous = document.documentElement.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		const back = () => dialog.current?.close();
		const reset = () => setView(initial);
		window.addEventListener('popstate', back);
		window.addEventListener('resize', reset);
		return () => {
			document.documentElement.style.overflow = previous;
			window.removeEventListener('popstate', back);
			window.removeEventListener('resize', reset);
		};
	}, [open]);

	function transform(factor: number, dx = 0, dy = 0) {
		const el = image.current,
			frame = el?.parentElement;
		if (!el || !frame) return;
		const width = el.offsetWidth,
			height = el.offsetHeight;
		const w = frame.clientWidth,
			h = frame.clientHeight;
		setView((old) => {
			const scale = Math.min(6, Math.max(1, old.scale * factor));
			if (scale === 1) return initial;
			return {
				scale,
				x: clamp((old.x * scale) / old.scale + dx, Math.max(0, (width * scale - w) / 2)),
				y: clamp((old.y * scale) / old.scale + dy, Math.max(0, (height * scale - h) / 2)),
			};
		});
	}
	function move(e: PointerEvent) {
		const touches = points.current;
		const prev = touches.get(e.pointerId);
		if (!prev) return;
		const next = { x: e.clientX, y: e.clientY };
		touches.set(e.pointerId, next);
		if (touches.size === 1 && view.scale > 1) transform(1, next.x - prev.x, next.y - prev.y);
		if (touches.size === 2) {
			const [a, b] = touches.values();
			const other = a === next ? b : a;
			transform(
				distance(next, other) / Math.max(1, distance(prev, other)),
				(next.x - prev.x) / 2,
				(next.y - prev.y) / 2,
			);
		}
	}
	function release(e: PointerEvent) {
		points.current.delete(e.pointerId);
		const from = start.current;
		start.current = null;
		if (!from) return;
		const dx = e.clientX - from.x,
			dy = e.clientY - from.y;
		if (multiple && view.scale === 1 && Math.abs(dx) > Math.max(48, Math.abs(dy))) {
			select(index + (dx < 0 ? 1 : -1));
		} else if (Math.hypot(dx, dy) < 6) {
			if (e.target !== image.current && view.scale === 1) {
				dialog.current?.close();
				return;
			}
			if (lastTap.current && e.timeStamp - lastTap.current < 320) {
				if (view.scale > 1) setView(initial);
				else transform(2.5);
				lastTap.current = 0;
			} else lastTap.current = e.timeStamp;
		}
	}
	if (!item) return null;

	return (
		<section className={s.gallery}>
			<h2 className="text-xl font-semibold">Galeria realizacji</h2>
			<div className={s.grid}>
				{images.map((photo, i) => (
					<button
						type="button"
						className={s.thumb}
						key={photo.src}
						onClick={() => show(i)}
						aria-haspopup="dialog"
					>
						<Image
							src={withBasePath(photo.src)}
							width={1280}
							height={720}
							sizes={
								multiple
									? '(max-width:640px) 90vw, 550px'
									: '(max-width:1100px) 90vw, 1100px'
							}
							alt=""
						/>
						<span>
							{photo.caption ?? `Zdjęcie ${i + 1}`} <Expand size={20} />
						</span>
					</button>
				))}
			</div>
			<dialog
				ref={dialog}
				className={s.viewer}
				aria-label="Podgląd zdjęć"
				onClose={() => {
					setOpen(false);
					if (history.state?.gallery) history.back();
				}}
				onKeyDown={(e) => {
					if (multiple && e.key === 'ArrowLeft') select(index - 1);
					if (multiple && e.key === 'ArrowRight') select(index + 1);
					if (e.key === '+' || e.key === '=') transform(1.5);
					if (e.key === '-') transform(1 / 1.5);
					if (e.key === '0') setView(initial);
				}}
			>
				<div className={s.bar}>
					<strong aria-live="polite">{item.caption ?? 'Podgląd zdjęcia'}</strong>
					<a
						href={withBasePath(item.src)}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Otwórz oryginał w nowej karcie"
					>
						<ExternalLink size={20} />
					</a>
					<button
						type="button"
						onClick={() => dialog.current?.close()}
						aria-label="Zamknij galerię"
					>
						<X />
					</button>
				</div>
				<div
					className={s.viewport}
					data-zoomed={view.scale > 1}
					onWheel={(e) => transform(Math.exp(-e.deltaY * 0.002))}
					onPointerDown={(e) => {
						if (e.button !== 0) return;
						if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId);
						const point = { x: e.clientX, y: e.clientY };
						points.current.set(e.pointerId, point);
						start.current = points.current.size === 1 ? point : null;
					}}
					onPointerMove={move}
					onPointerUp={release}
					onPointerCancel={() => {
						points.current.clear();
						start.current = null;
					}}
				>
					{open && (
						<Image
							key={item.src}
							ref={image}
							alt={item.caption ?? 'Zdjęcie realizacji'}
							src={withBasePath(item.src)}
							width={1600}
							height={900}
							unoptimized
							loading="eager"
							draggable={false}
							style={
								view.scale > 1
									? {
											transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
										}
									: undefined
							}
						/>
					)}
				</div>
				<div className={s.tools}>
					{multiple && (
						<p className={s.swipeHint}>
							<MoveHorizontal size={18} aria-hidden="true" />
							Przesuń w lewo lub w prawo
						</p>
					)}
					{multiple && (
						<button
							type="button"
							onClick={() => select(index - 1)}
							aria-label="Poprzednie zdjęcie"
						>
							<ArrowLeft />
						</button>
					)}
					<button
						type="button"
						disabled={view.scale === 1}
						onClick={() => transform(1 / 1.5)}
						aria-label="Pomniejsz"
					>
						<Minus />
					</button>
					<button
						type="button"
						onClick={() => setView(initial)}
						aria-label="Dopasuj zdjęcie"
						title="Dopasuj zdjęcie"
					>
						{Math.round(view.scale * 100)}%
					</button>
					<button
						type="button"
						disabled={view.scale === 6}
						onClick={() => transform(1.5)}
						aria-label="Powiększ"
					>
						<Plus />
					</button>
					{multiple && (
						<>
							<span>
								{index + 1} / {images.length}
							</span>
							<button
								type="button"
								onClick={() => select(index + 1)}
								aria-label="Następne zdjęcie"
							>
								<ArrowRight />
							</button>
						</>
					)}
				</div>
			</dialog>
		</section>
	);
}
