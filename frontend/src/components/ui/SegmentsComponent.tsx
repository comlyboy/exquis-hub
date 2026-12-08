import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

/** Progress as one block per step. */
export function SegmentsComponent({
	done,
	total,
}: {
	done: number;
	total: number;
}) {
	return (
		<span
			role="img"
			aria-label={`${done} of ${total} done`}
			className="flex h-8 gap-1.5"
		>
			{Array.from({ length: total }, (_, index) => (
				<span
					key={index}
					className={parseClassnames('flex-1 rounded-md', {
						'bg-accent': index < done,
						'bg-rule': index >= done,
					})}
				/>
			))}
		</span>
	);
}
