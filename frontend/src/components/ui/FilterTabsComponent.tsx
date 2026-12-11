import { parseClassnames } from '@/utils/parseClassnames';

interface IFilterTabsComponentProps<TValue extends string> {
	label: string;
	tabs: { value: TValue; count: number }[];
	value: TValue;
	onChange: (value: TValue) => void;
	/** `compact` for pages whose cards are compact too. */
	size?: 'default' | 'compact';
}

export function FilterTabsComponent<TValue extends string>({
	label,
	tabs,
	value,
	onChange,
	size = 'default',
}: IFilterTabsComponentProps<TValue>) {
	return (
		<div
			role="group"
			aria-label={label}
			className={parseClassnames(
				'flex flex-wrap',
				size === 'compact' ? 'gap-2' : 'gap-2.5',
			)}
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
							'flex cursor-pointer items-center rounded-full border font-normal',
							{
								'gap-3 px-6 py-3.5': size === 'default',
								'gap-2 px-4 py-2 text-sm': size === 'compact',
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
