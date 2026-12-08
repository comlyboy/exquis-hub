import { type ReactNode } from 'react';

import { ButtonComponent } from '@/components/ui/ButtonComponent';

interface IPageHeaderComponentProps {
	title: string;
	/** Search, links or extra buttons, placed before the main action. */
	children?: ReactNode;
	actionLabel?: string;
	onAction?: () => void;
}

export function PageHeaderComponent({
	title,
	children,
	actionLabel,
	onAction,
}: IPageHeaderComponentProps) {
	return (
		<header className="flex flex-wrap items-center justify-between gap-4">
			<h1 className="text-[40px] leading-tight font-light tracking-[-0.01em]">
				{title}
			</h1>
			<div className="flex flex-wrap items-center gap-2.5">
				{children}
				{actionLabel && (
					<ButtonComponent variant="primary" onClick={onAction}>
						{actionLabel}
					</ButtonComponent>
				)}
			</div>
		</header>
	);
}
