'use client';

import { useEffect, useRef, useState } from 'react';
import { getHeaderOffset, isDocumentScrollLocked } from '@/lib/scrollToSection';

/** DOM section → which nav item should stay highlighted */
export type SectionSpyEntry = {
	id: string;
	navId: string;
};

function syncHash(navId: string | null, path: string) {
	if (typeof window === 'undefined') return;
	if (window.location.pathname !== path) return;

	const next = navId ? `#${navId}` : '';

	if (navId) {
		if (window.location.hash !== next) {
			window.history.replaceState(null, '', `${path}${next}`);
		}
	} else if (window.location.hash) {
		window.history.replaceState(null, '', path);
	}
}

/**
 * Tracks which nav item is active based on scroll position.
 * Multiple page sections can map to one nav id (e.g. specialization → about).
 */
export function useScrollSpy(sections: SectionSpyEntry[]) {
	const [active, setActive] = useState<string | null>(null);

	const activeRef = useRef<string | null>(null);

	useEffect(() => {
		if (!sections.length) {
			activeRef.current = null;
			setActive(null);
			return;
		}

		const path = window.location.pathname;
		const onScroll = () => {
			if (window.location.pathname !== path) return;

			// Body is position:fixed while the mobile menu is open.
			// scrollY≈0 and a collapsed scrollHeight make nearBottom always true → false #contact.
			if (isDocumentScrollLocked()) return;

			const offset = getHeaderOffset(4);
			const isMobile = window.innerWidth < 768;
			const triggerLine = offset + window.innerHeight * (isMobile ? 0.42 : 0.25);
			const lastTriggerLine = offset + window.innerHeight * 0.22;

			let currentNav: string | null = null;
			const lastIndex = sections.length - 1;

			for (let i = 0; i < sections.length; i++) {
				const { id, navId } = sections[i];
				const el = document.getElementById(id);
				if (!el) continue;

				const rect = el.getBoundingClientRect();
				const isLast = i === lastIndex;
				const line = isLast && lastIndex > 0 ? lastTriggerLine : triggerLine;
				// Last section whose top passed its trigger line stays active until the next one starts
				if (rect.top <= line) {
					currentNav = navId;
				} else if (isLast && window.scrollY > 80) {
					// Short bottom sections (like footer/contact) may never reach the upper trigger line on desktop
					const visiblePx =
						Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, offset);
					const effectiveHeight = Math.min(rect.height, window.innerHeight - offset);
					if (effectiveHeight > 0 && visiblePx >= effectiveHeight * 0.72) {
						currentNav = navId;
					}
				}
			}

			const nearBottom =
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

			if (nearBottom) {
				currentNav = sections[lastIndex]?.navId ?? null;
			}

			if (!currentNav && window.scrollY < 80) {
				currentNav = null;
			}

			if (currentNav === activeRef.current) return;

			activeRef.current = currentNav;
			setActive(currentNav);

			// Side effects MUST stay outside setState - Next.js Router listens to
			// history.replaceState and would throw "update Router while rendering Header"
			queueMicrotask(() => syncHash(currentNav, path));
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		onScroll();

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	}, [sections]);

	return active;
}
