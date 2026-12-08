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
		<div role="group" aria-label={label} className="flex flex-wrap gap-2.5">
			{tabs.map((tab) => {
				const isSelected = tab.value === value;
				return (
					<button
						key={tab.value}
						type="button"
						aria-pressed={isSelected}
						onClick={() => onChange(tab.value)}
						className={parseClassnames(
							'flex cursor-pointer items-center gap-3 rounded-full border px-6 py-3.5 font-normal',
							{
								'border-invert bg-invert text-on-invert': isSelected,
								'border-rule hover:border-ink': !isSelected,
							},
						)}
					>
						{tab.value}
						<span className="text-[13px] opacity-60">{tab.count}</span>
					</button>
				);
			})}
		</div>
	);
}
