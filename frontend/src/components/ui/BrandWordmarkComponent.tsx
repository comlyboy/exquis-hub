import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export function BrandWordmarkComponent({ className }: { className?: string }) {
	return (
		<span
			className={parseClassnames(
				'flex items-center gap-2.5 text-[22px] font-medium whitespace-nowrap',
				className,
			)}
		>
			<span
				aria-hidden="true"
				className="size-3.5 rounded-full bg-accent ring-1 ring-ink/20"
			/>
			exquis hub
		</span>
	);
}
