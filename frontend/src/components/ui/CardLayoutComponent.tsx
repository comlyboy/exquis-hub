import { type ReactNode } from 'react';

import { parseClassnames } from '@/utils/parseClassnames';

interface ICardLayoutComponentProps {
	/** `accent` is the accent panel that holds the selected item. */
	variant?: 'panel' | 'accent';
	className?: string;
	/** Names the card for the welcome tour, which points at it by this. */
	dataTour?: string;
	children: ReactNode;
}

export function CardLayoutComponent({
	variant = 'panel',
	className,
	dataTour,
	children,
}: ICardLayoutComponentProps) {
	return (
		<section
			data-tour={dataTour}
			className={parseClassnames(
				'flex min-w-0 flex-col gap-5 rounded-[20px] p-6',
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
