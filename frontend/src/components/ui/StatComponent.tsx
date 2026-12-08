import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

interface IStatComponentProps {
	label: string;
	value: string | number;
	unit?: string;
	/** `panel` is the smaller size used inside an accent panel. */
	size?: 'page' | 'panel';
}

/** A headline figure: a small label over a very large, light number. */
export function StatComponent({
	label,
	value,
	unit,
	size = 'page',
}: IStatComponentProps) {
	return (
		<div className="flex flex-col">
			<span
				className={parseClassnames({
					'text-mute': size === 'page',
					'text-sm': size === 'panel',
				})}
			>
				{label}
			</span>
			<span
				className={parseClassnames('leading-none tracking-[-0.02em]', {
					'text-[clamp(48px,6vw,76px)] font-extralight': size === 'page',
					'text-[52px] font-light': size === 'panel',
				})}
			>
				{value}
				{unit && ' '}
				{unit && (
					<span
						className={parseClassnames(
							'inline-block align-top text-lg leading-none font-light',
							{
								'pt-3': size === 'page',
								'pt-2': size === 'panel',
							},
						)}
					>
						{unit}
					</span>
				)}
			</span>
		</div>
	);
}

export function StatRowComponent({ stats }: { stats: IStatComponentProps[] }) {
	return (
		<div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
			{stats.map((stat) => (
				<StatComponent key={stat.label} {...stat} />
			))}
		</div>
	);
}
