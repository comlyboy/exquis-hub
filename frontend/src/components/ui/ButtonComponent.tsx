import { type ButtonHTMLAttributes } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface IButtonComponentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'link';
}

export function ButtonComponent({
	variant = 'secondary',
	className,
	...buttonProps
}: IButtonComponentProps) {
	return (
		<button
			type="button"
			{...buttonProps}
			className={parseClassnames(
				'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[3px] text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
				{
					'bg-brand px-5 py-2.5 text-on-brand hover:opacity-90':
						variant === 'primary',
					'border border-edge bg-panel px-3.5 py-2 hover:border-brand':
						variant === 'secondary',
					'py-2 text-brand-text hover:underline': variant === 'link',
				},
				className,
			)}
		/>
	);
}
