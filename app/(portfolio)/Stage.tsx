'use client';
import { Pause, Play } from 'lucide-react';
import { createContext, useEffect, useRef, useState } from 'react';
import type { mount } from './orbit';
import s from './studio.module.css';

export const MotionContext = createContext(false);

export function Stage({ children }: { children: React.ReactNode }) {
	const root = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const scene = useRef<ReturnType<typeof mount> | null>(null);
	const [motion, enable] = useState(false);
	const [unsupported, disable] = useState(false);
	useEffect(() => {
		const media = matchMedia('(prefers-reduced-motion: reduce)');
		const sync = () => enable(!media.matches);
		sync();
		media.addEventListener('change', sync);
		return () => media.removeEventListener('change', sync);
	}, []);
	useEffect(() => {
		const screen = canvas.current;
		const lost = () => disable(true);
		screen?.addEventListener('webglcontextlost', lost);
		return () => {
			screen?.removeEventListener('webglcontextlost', lost);
			scene.current?.dispose();
			scene.current = null;
		};
	}, []);
	useEffect(() => {
		if (scene.current) {
			scene.current.setMotion(motion && !unsupported);
			return;
		}
		const el = root.current,
			screen = canvas.current;
		if (!el || !screen || !motion || unsupported) return;
		let disposed = false;
		import('./orbit')
			.then(({ mount }) => {
				if (!disposed) scene.current = mount(el, screen, () => disable(true));
			})
			.catch(() => {
				if (!disposed) disable(true);
			});
		return () => {
			disposed = true;
		};
	}, [motion, unsupported]);
	return (
		<div ref={root} className={s.story} data-motion={motion}>
			<div className={s.pin} aria-hidden="true">
				<canvas ref={canvas} />
			</div>
			<MotionContext value={motion}>{children}</MotionContext>
			<button type="button" className={s.pause} onClick={() => enable(!motion)}>
				{motion ? <Pause size={14} /> : <Play size={14} />}
				{motion ? 'Wyłącz ruch' : 'Włącz ruch'}
			</button>
		</div>
	);
}
