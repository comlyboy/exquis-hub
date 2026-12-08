export function ChipComponent({
	title,
	detail,
}: {
	title: string;
	detail: string;
}) {
	return (
		<span className="flex flex-col rounded-[34px] bg-chip px-6 py-3 text-on-chip">
			<span className="font-normal">{title}</span>
			<span className="text-[13px] opacity-65">{detail}</span>
		</span>
	);
}
