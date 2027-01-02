'use client';
import { type ReactNode, useEffect, useRef } from 'react';

export function ScrollPreviews({ children }: { children: ReactNode }) {
	const previews = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const links = previews.current?.querySelectorAll('a');
		if (!links?.length) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting, intersectionRatio } of entries) {
					// Only rewind offscreen, so slight scroll changes don't restart the preview.
					if (!isIntersecting) target.removeAttribute('data-preview');
					else if (intersectionRatio >= 0.5) target.setAttribute('data-preview', '');
				}
			},
			{ threshold: [0, 0.5] },
		);
		for (const link of links) observer.observe(link);
		return () => observer.disconnect();
	}, []);

	return <div ref={previews}>{children}</div>;
}
