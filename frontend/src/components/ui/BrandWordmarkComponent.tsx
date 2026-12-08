import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

/** The logo: "exquis" in the text colour, "hub" in a primary pill. Sized by its font size. */
export function BrandWordmarkComponent({ className }: { className?: string }) {
	return (
		<span
			className={parseClassnames(
				'inline-flex items-center gap-[0.2em] text-[22px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap',
				className,
			)}
		>
			exquis{' '}
			<span className="rounded-full bg-accent px-[0.5em] pt-[0.1em] pb-[0.18em] font-medium text-on-accent">
				hub
			</span>
		</span>
	);
}
