import { type HTMLAttributes, type ReactNode } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface ICardLayoutComponentProps extends HTMLAttributes<HTMLDivElement> {
	variant?: 'default' | 'dashed';
	children: ReactNode;
}

/** The standard surface for grouped content. It has no padding; pass spacing through `className`. */
export function CardLayoutComponent({
	variant = 'default',
	className,
	children,
	...divProps
}: ICardLayoutComponentProps) {
	return (
		<div
			{...divProps}
			className={parseClassnames(
				'rounded-[20px] border',
				{
					'border-rule bg-panel': variant === 'default',
					'border-dashed border-edge/50': variant === 'dashed',
				},
				className,
			)}
		>
			{children}
		</div>
	);
}
