import { type ReactNode } from 'react';

import { parseClassnames } from '@/utils/parseClassnames';

interface IRecordRowComponentProps {
	reference: string;
	title: string;
	detail: string;
	isSelected: boolean;
	onSelect: () => void;
	/** The status, at the right edge. */
	status: ReactNode;
	/** A control before the row, such as a checkbox. */
	leading?: ReactNode;
}

/** A pill-shaped list row. The selected one turns white and drives the detail panel. */
export function RecordRowComponent({
	reference,
	title,
	detail,
	isSelected,
	onSelect,
	status,
	leading,
}: IRecordRowComponentProps) {
	return (
		<li
			className={parseClassnames('flex items-center rounded-[32px] border', {
				'border-invert bg-invert text-on-invert': isSelected,
				'border-rule bg-panel': !isSelected,
			})}
		>
			{leading && <span className="flex pl-5">{leading}</span>}
			<button
				type="button"
				aria-current={isSelected}
				onClick={onSelect}
				className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[32px] px-5 py-2.5 text-left"
			>
				<span className="hidden w-16 shrink-0 text-sm sm:block">
					{reference}
				</span>
				<span className="flex min-w-0 flex-1 flex-col">
					<span className="truncate text-base">{title}</span>
					<span className="truncate text-[13px] opacity-65">{detail}</span>
				</span>
				{status}
			</button>
		</li>
	);
}
