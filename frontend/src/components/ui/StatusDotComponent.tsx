import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export type StatusTone = 'info' | 'success' | 'warn' | 'danger';

export function StatusDotComponent({
	label,
	tone,
}: {
	label: string;
	tone: StatusTone;
}) {
	return (
		<span className="flex shrink-0 items-center gap-2 text-sm whitespace-nowrap">
			<span
				aria-hidden="true"
				className={parseClassnames('size-2.5 rounded-full', {
					'bg-dot-info': tone === 'info',
					'bg-dot-success': tone === 'success',
					'bg-dot-warn': tone === 'warn',
					'bg-dot-danger': tone === 'danger',
				})}
			/>
			{label}
		</span>
	);
}
