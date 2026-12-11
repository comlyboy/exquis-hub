import { pillClassNames, pillRowClassNames } from '@/utils/pillClassNames';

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
		<div role="group" aria-label={label} className={pillRowClassNames}>
			{tabs.map((tab) => {
				const isSelected = tab.value === value;
				return (
					<button
						key={tab.value}
						type="button"
						aria-pressed={isSelected}
						onClick={() => onChange(tab.value)}
						className={pillClassNames(isSelected)}
					>
						{tab.value}
						<span className="text-[13px] opacity-60">{tab.count}</span>
					</button>
				);
			})}
		</div>
	);
}
