import { type ReactNode } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface ICardLayoutComponentProps {
	/** `accent` is the accent panel that holds the selected item. */
	variant?: 'panel' | 'accent';
	className?: string;
	children: ReactNode;
}

export function CardLayoutComponent({
	variant = 'panel',
	className,
	children,
}: ICardLayoutComponentProps) {
	return (
		<section
			className={parseClassnames(
				'flex min-w-0 flex-col gap-5 rounded-[32px] p-7',
				{
					'border border-rule bg-panel': variant === 'panel',
					'bg-accent text-on-accent': variant === 'accent',
				},
				className,
			)}
		>
			{children}
		</section>
	);
}
