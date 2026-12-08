import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { branding } from '@/config/branding';

export function BrandWordmarkComponent({ className }: { className?: string }) {
	return (
		<span
			className={parseClassnames(
				'text-xl font-bold tracking-[-0.04em] text-ink',
				className,
			)}
		>
			{branding.productName}
			<span className="text-brand">.</span>
		</span>
	);
}
