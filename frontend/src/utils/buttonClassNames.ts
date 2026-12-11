import { parseClassnames } from '@/utils/parseClassnames';

export type ButtonVariant = 'primary' | 'outline' | 'onAccent' | 'link';
export type ButtonSize = 'default' | 'compact' | 'small';

/** Padding and text size per variant and size. The `link` variant has no box, so it ignores the size. */
const sizeClassNames: Record<ButtonSize, Record<ButtonVariant, string>> = {
	default: {
		primary: 'px-7 py-3.5',
		outline: 'px-6 py-3',
		onAccent: 'px-6 py-3',
		link: 'py-2',
	},
	small: {
		primary: 'px-4 py-1.5 text-[13px]',
		outline: 'px-3.5 py-1 text-[13px]',
		onAccent: 'px-3.5 py-1 text-[13px]',
		link: 'py-1',
	},
	compact: {
		primary: 'px-5 py-2.5 text-sm',
		outline: 'px-4 py-2 text-sm',
		onAccent: 'px-4 py-2 text-sm',
		link: 'py-2',
	},
};

/** The look of a button, shared by `ButtonComponent` and `ButtonLinkComponent` so a link can look like one. */
export function buttonClassNames(
	variant: ButtonVariant,
	className?: string,
	size: ButtonSize = 'default',
) {
	return parseClassnames(
		'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-opacity disabled:cursor-not-allowed disabled:opacity-40',
		sizeClassNames[size][variant],
		{
			'bg-accent text-on-accent hover:opacity-85': variant === 'primary',
			'border border-rule hover:border-ink': variant === 'outline',
			'border border-on-accent text-on-accent hover:bg-on-accent hover:text-accent':
				variant === 'onAccent',
			'text-link hover:underline': variant === 'link',
		},
		className,
	);
}
