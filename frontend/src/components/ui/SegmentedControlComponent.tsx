import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface ISegmentedControlComponentProps<TValue extends string> {
	label: string;
	options: { value: TValue; label: string }[];
	value: TValue;
	onChange: (value: TValue) => void;
}

export function SegmentedControlComponent<TValue extends string>({
	label,
	options,
	value,
	onChange,
}: ISegmentedControlComponentProps<TValue>) {
	return (
		<div role="group" aria-label={label} className="mb-5 flex flex-wrap gap-2">
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					aria-pressed={option.value === value}
					onClick={() => onChange(option.value)}
					className={parseClassnames(
						'cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
						{
							'border-ink bg-ink text-paper': option.value === value,
							'border-rule text-mute hover:text-ink': option.value !== value,
						},
					)}
				>
					{option.label}
				</button>
			))}
		</div>
	);
}
