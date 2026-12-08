import { PostArtComponent } from '@/components/home/PostArtComponent';
import { type IGuideline } from '@/data/home';

export function GuidelineTileComponent({
	guideline,
	onOpen,
}: {
	guideline: IGuideline;
	onOpen: (guideline: IGuideline) => void;
}) {
	return (
		<button
			type="button"
			onClick={() => onOpen(guideline)}
			className="relative flex min-h-38 flex-1 cursor-pointer flex-col justify-end overflow-hidden rounded-[32px] border border-rule p-6 text-left text-chip"
		>
			<PostArtComponent art={guideline.art} />
			<span className="relative text-[22px] leading-tight font-normal">
				{guideline.title}
			</span>
			<span className="relative text-sm">Read the guide</span>
		</button>
	);
}
