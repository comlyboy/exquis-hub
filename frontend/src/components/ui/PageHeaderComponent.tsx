import { type ReactNode } from 'react';

import { NotificationsComponent } from '@/components/dashboard/NotificationsComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';

interface IPageHeaderComponentProps {
	title: string;
	/** A line under the title that says what the page is for. */
	subtitle?: string;
	/** Search, links or extra buttons, placed before the main action. They are the page's own, so they vary. */
	children?: ReactNode;
	actionLabel?: string;
	/** Runs something, such as opening a dialog. To go to another page use `actionTo`. */
	onAction?: () => void;
	/** Where the main action goes. Makes it a link. */
	actionTo?: string;
}

/**
 * The top of every page: the title (and subtitle) on the left, then whatever the page needs, its main action, and
 * the notifications bell on the right. On a phone the bell is in the top bar instead.
 */
export function PageHeaderComponent({
	title,
	subtitle,
	children,
	actionLabel,
	onAction,
	actionTo,
}: IPageHeaderComponentProps) {
	return (
		<header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
			<div className="min-w-0">
				<h1 className="text-[32px] leading-tight font-semibold tracking-[-0.02em]">
					{title}
				</h1>
				{subtitle && <p className="mt-0.5 max-w-2xl text-mute">{subtitle}</p>}
			</div>
			<div
				data-tour="page-actions"
				className="flex flex-wrap items-center gap-2"
			>
				{children}
				{actionLabel && actionTo && (
					<ButtonLinkComponent variant="primary" size="compact" to={actionTo}>
						{actionLabel}
					</ButtonLinkComponent>
				)}
				{actionLabel && !actionTo && (
					<ButtonComponent variant="primary" size="compact" onClick={onAction}>
						{actionLabel}
					</ButtonComponent>
				)}
				<span data-tour="notifications" className="hidden lg:block">
					<NotificationsComponent size="small" />
				</span>
			</div>
		</header>
	);
}
