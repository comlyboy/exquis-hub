import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export type StatusTone = 'info' | 'success' | 'warn' | 'danger';

export function StatusTagComponent({
	label,
	tone,
}: {
	label: string;
	tone: StatusTone;
}) {
	return (
		<span
			className={parseClassnames(
				'inline-block rounded-full border px-3 py-0.5 text-[13px] whitespace-nowrap',
				{
					'border-brand/30 bg-brand-soft text-brand-text': tone === 'info',
					'border-success/30 bg-success-soft text-success': tone === 'success',
					'border-warn/30 bg-warn-soft text-warn': tone === 'warn',
					'border-danger/30 bg-danger-soft text-danger': tone === 'danger',
				},
			)}
		>
			{label}
		</span>
	);
}
