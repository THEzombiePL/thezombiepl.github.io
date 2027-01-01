import type { Project } from '@/lib/mdx';

const labels = {
	rozwijany: 'Rozwijany',
	ukonczony: 'Ukończony',
	'w-trakcie': 'W trakcie',
	'w-przygotowaniu': 'W przygotowaniu',
};

export function ProjectStatus({ status }: Pick<Project, 'status'>) {
	const style = {
		rozwijany: 'bg-sky-400/10 text-sky-300',
		ukonczony: 'bg-emerald-400/10 text-emerald-300',
		'w-trakcie': 'bg-amber-400/10 text-amber-300',
		'w-przygotowaniu': 'bg-amber-400/10 text-amber-300',
	};
	return (
		<span
			className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium ${style[status]}`}
		>
			<span className="size-1.5 rounded-full bg-current" />
			{labels[status]}
		</span>
	);
}
