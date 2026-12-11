import { Link } from 'react-router';

import { ArtworkComponent } from '@/components/home/ArtworkComponent';
import { type IGuideline } from '@/data/home';

export function GuidelineTileComponent({
	guideline,
}: {
	guideline: IGuideline;
}) {
	return (
		<Link
			to={`/guidelines/${guideline.id}`}
			className="relative flex min-h-38 flex-1 cursor-pointer flex-col justify-end overflow-hidden rounded-[20px] border border-rule p-6 text-left text-chip"
		>
			<ArtworkComponent art={guideline.art} />
			<span className="relative text-[22px] leading-tight font-normal">
				{guideline.title}
			</span>
			<span className="relative text-sm">Read the guide</span>
		</Link>
	);
}
