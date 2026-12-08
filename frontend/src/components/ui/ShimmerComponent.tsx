import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

/**
 * One placeholder block with a soft highlight sweeping across it. Arrange several in the shape of what
 * is loading. Holds still when the device asks for reduced motion.
 */
export function ShimmerComponent({ className }: { className?: string }) {
	return (
		<div
			aria-hidden="true"
			className={parseClassnames(
				'relative overflow-hidden rounded-full bg-rule/60',
				'before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-linear-to-r before:from-transparent before:via-ink/10 before:to-transparent',
				'motion-reduce:before:animate-none',
				className,
			)}
		/>
	);
}
