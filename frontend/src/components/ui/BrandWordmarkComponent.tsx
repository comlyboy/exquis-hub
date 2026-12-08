import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

export function BrandWordmarkComponent({ className }: { className?: string }) {
	return (
		<span className={parseClassnames('text-lg font-bold text-ink', className)}>
			exquis<span className="text-brand-text">hub</span>
		</span>
	);
}
