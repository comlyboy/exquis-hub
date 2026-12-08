import { type ReactNode } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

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
			className={parseClassnames('flex items-center rounded-[40px] border', {
				'border-invert bg-invert text-on-invert': isSelected,
				'border-rule bg-panel': !isSelected,
			})}
		>
			{leading && <span className="flex pl-6">{leading}</span>}
			<button
				type="button"
				aria-current={isSelected}
				onClick={onSelect}
				className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-[40px] px-6 py-4 text-left"
			>
				<span className="hidden w-20 shrink-0 sm:block">{reference}</span>
				<span className="flex min-w-0 flex-1 flex-col">
					<span className="truncate text-lg">{title}</span>
					<span className="truncate text-[13px] opacity-65">{detail}</span>
				</span>
				{status}
			</button>
		</li>
	);
}
