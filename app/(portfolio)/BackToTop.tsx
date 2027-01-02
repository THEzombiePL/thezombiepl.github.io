'use client';

import { ArrowUp } from 'lucide-react';

export function BackToTop({ className }: { className?: string }) {
	return (
		<button
			type="button"
			className={className}
			onClick={() => {
				const reduced =
					window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
					Boolean(document.querySelector('[data-motion="false"]'));
				window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
			}}
		>
			Wróć na górę <ArrowUp size={15} aria-hidden="true" />
		</button>
	);
}
