import { parseClassnames } from '@/utils/parseClassnames';

/** The one look of a pill that switches a view: section tabs, filters, categories. Filled when it is the current one. */
export function pillClassNames(isActive: boolean, className?: string) {
	return parseClassnames(
		'flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-normal',
		{
			'border-invert bg-invert text-on-invert': isActive,
			'border-rule hover:border-ink': !isActive,
		},
		className,
	);
}

/** The gap between pills in a row, and the wrapping, shared so every page's tabs line up. */
export const pillRowClassNames = 'flex flex-wrap gap-2';
