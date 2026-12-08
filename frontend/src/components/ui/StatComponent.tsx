interface IStatComponentProps {
	label: string;
	value: string | number;
	unit?: string;
}

/** A figure about the item in a panel: a small label over a large, light number. */
export function StatComponent({ label, value, unit }: IStatComponentProps) {
	return (
		<div className="flex flex-col">
			<span className="text-sm">{label}</span>
			<span className="text-[52px] leading-none font-light tracking-[-0.02em]">
				{value}
				{unit && ' '}
				{unit && (
					<span className="inline-block pt-2 align-top text-lg leading-none">
						{unit}
					</span>
				)}
			</span>
		</div>
	);
}
