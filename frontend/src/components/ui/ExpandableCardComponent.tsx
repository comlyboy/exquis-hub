import { useId, type ReactNode } from 'react';

import { ChevronDownIcon } from '@/components/ui/icons';
import { parseClassnames } from '@/utils/parseClassnames';

interface IExpandableCardComponentProps {
	title: ReactNode;
	/** A line under the title that stays visible when the card is closed. */
	subtitle?: ReactNode;
	isOpen: boolean;
	onToggle: () => void;
	children: ReactNode;
}

/** A card that shows its heading and opens to show the rest, for lists where most items need not be read at once. */
export function ExpandableCardComponent({
	title,
	subtitle,
	isOpen,
	onToggle,
	children,
}: IExpandableCardComponentProps) {
	const contentId = useId();

	return (
		<div className="rounded-[16px] border border-rule">
			<button
				type="button"
				aria-expanded={isOpen}
				aria-controls={contentId}
				onClick={onToggle}
				className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-left hover:bg-rule/40"
			>
				<span className="min-w-0">
					<span className="block font-medium">{title}</span>
					{subtitle && (
						<span className="block text-sm text-mute">{subtitle}</span>
					)}
				</span>
				<ChevronDownIcon
					className={parseClassnames(
						'size-4 shrink-0 text-mute transition-transform',
						{ 'rotate-180': isOpen },
					)}
				/>
			</button>
			{isOpen && (
				<div id={contentId} className="border-t border-rule px-4 py-3">
					{children}
				</div>
			)}
		</div>
	);
}
