import { parseClassnames } from '@/utils/parseClassnames';

export type ButtonVariant = 'primary' | 'outline' | 'onAccent' | 'link';

/** The look of a button, shared by `ButtonComponent` and `ButtonLinkComponent` so a link can look like one. */
export function buttonClassNames(variant: ButtonVariant, className?: string) {
	return parseClassnames(
		'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-opacity disabled:cursor-not-allowed disabled:opacity-40',
		{
			'bg-accent px-7 py-3.5 text-on-accent hover:opacity-85':
				variant === 'primary',
			'border border-rule px-6 py-3 hover:border-ink': variant === 'outline',
			'border border-on-accent px-6 py-3 text-on-accent hover:bg-on-accent hover:text-accent':
				variant === 'onAccent',
			'py-2 text-link hover:underline': variant === 'link',
		},
		className,
	);
}
