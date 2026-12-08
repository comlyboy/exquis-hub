import { type ReactNode } from 'react';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { PlusIcon } from '@/components/ui/icons';

interface IPageHeaderComponentProps {
	title: string;
	/** Text links beside the title. */
	links?: ReactNode;
	actionLabel?: string;
	onAction?: () => void;
}

export function PageHeaderComponent({
	title,
	links,
	actionLabel,
	onAction,
}: IPageHeaderComponentProps) {
	return (
		<header className="flex flex-wrap items-center gap-x-9 gap-y-3 bg-panel px-4 py-5 sm:px-8">
			<h1 className="text-[28px] leading-tight font-semibold">{title}</h1>
			{links}
			{actionLabel && (
				<ButtonComponent
					variant="primary"
					onClick={onAction}
					className="ml-auto"
				>
					<PlusIcon className="size-4" />
					{actionLabel}
				</ButtonComponent>
			)}
		</header>
	);
}
