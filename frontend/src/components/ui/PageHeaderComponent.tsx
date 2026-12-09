import { type ReactNode } from 'react';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';

interface IPageHeaderComponentProps {
	title: string;
	/** Search, links or extra buttons, placed before the main action. */
	children?: ReactNode;
	actionLabel?: string;
	/** Runs something, such as opening a dialog. To go to another page use `actionTo`. */
	onAction?: () => void;
	/** Where the main action goes. Makes it a link. */
	actionTo?: string;
}

export function PageHeaderComponent({
	title,
	children,
	actionLabel,
	onAction,
	actionTo,
}: IPageHeaderComponentProps) {
	return (
		<header className="flex flex-wrap items-center justify-between gap-4">
			<h1 className="text-[40px] leading-tight font-light tracking-[-0.01em]">
				{title}
			</h1>
			<div className="flex flex-wrap items-center gap-2.5">
				{children}
				{actionLabel && actionTo && (
					<ButtonLinkComponent variant="primary" to={actionTo}>
						{actionLabel}
					</ButtonLinkComponent>
				)}
				{actionLabel && !actionTo && (
					<ButtonComponent variant="primary" onClick={onAction}>
						{actionLabel}
					</ButtonComponent>
				)}
			</div>
		</header>
	);
}
