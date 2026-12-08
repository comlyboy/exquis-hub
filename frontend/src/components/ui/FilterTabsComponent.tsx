import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface IFilterTabsComponentProps<TValue extends string> {
	label: string;
	tabs: { value: TValue; count: number }[];
	value: TValue;
	onChange: (value: TValue) => void;
}

export function FilterTabsComponent<TValue extends string>({
	label,
	tabs,
	value,
	onChange,
}: IFilterTabsComponentProps<TValue>) {
	return (
		<div
			role="group"
			aria-label={label}
			className="flex flex-wrap gap-x-8 px-4 sm:px-8"
		>
			{tabs.map((tab) => {
				const isSelected = tab.value === value;
				return (
					<button
						key={tab.value}
						type="button"
						aria-pressed={isSelected}
						onClick={() => onChange(tab.value)}
						className={parseClassnames(
							'flex cursor-pointer items-center gap-3 border-b-2 py-3 text-[15px] font-semibold',
							{ 'border-ink': isSelected, 'border-transparent': !isSelected },
						)}
					>
						{tab.value}
						<span
							className={parseClassnames(
								'rounded-full border px-2.5 text-[13px]',
								{
									'border-ink bg-ink text-paper': isSelected,
									'border-edge bg-panel': !isSelected,
								},
							)}
						>
							{tab.count}
						</span>
					</button>
				);
			})}
		</div>
	);
}
