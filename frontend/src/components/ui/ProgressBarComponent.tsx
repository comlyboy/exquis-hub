export function ProgressBarComponent({
	done,
	total,
}: {
	done: number;
	total: number;
}) {
	const percentage = total ? Math.round((done / total) * 100) : 0;

	return (
		<span className="flex items-center gap-2.5">
			<span
				role="progressbar"
				aria-valuenow={percentage}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-label="Progress"
				className="block h-1.5 w-36 bg-rule"
			>
				<span
					className="block h-full bg-brand"
					style={{ width: `${percentage}%` }}
				/>
			</span>
			<span className="text-[13px]">{percentage}%</span>
		</span>
	);
}
