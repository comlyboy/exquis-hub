import { type ButtonHTMLAttributes } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface IButtonComponentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** `onAccent` is for buttons sitting on an accent panel. */
	variant?: 'primary' | 'outline' | 'onAccent' | 'link';
}

export function ButtonComponent({
	variant = 'outline',
	className,
	...buttonProps
}: IButtonComponentProps) {
	return (
		<button
			type="button"
			{...buttonProps}
			className={parseClassnames(
				'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-opacity disabled:cursor-not-allowed disabled:opacity-40',
				{
					'bg-accent px-7 py-3.5 text-on-accent hover:opacity-85':
						variant === 'primary',
					'border border-rule px-6 py-3 hover:border-ink':
						variant === 'outline',
					'border border-on-accent px-6 py-3 text-on-accent hover:bg-on-accent hover:text-accent':
						variant === 'onAccent',
					'py-2 text-link hover:underline': variant === 'link',
				},
				className,
			)}
		/>
	);
}
