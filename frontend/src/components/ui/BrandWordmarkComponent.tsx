import { brandColors, wordmarkLogo, type IBrandShape } from '@/data/brand';
import { parseClassnames } from '@/utils/parseClassnames';

function WordmarkShapeComponent({
	shape,
	isMono,
}: {
	shape: IBrandShape;
	isMono: boolean;
}) {
	const Tag = shape.tag;
	const colour = isMono ? 'currentColor' : brandColors[shape.color];
	return <Tag {...shape.attributes} {...{ [shape.paint]: colour }} />;
}

/**
 * The logo: the "exquis" wordmark and "hub" in a primary pill. Sized by its font size. Coloured by default; with
 * `isMono` the wordmark takes the text colour, for places that should stay black and white.
 */
export function BrandWordmarkComponent({
	isMono = false,
	className,
}: {
	isMono?: boolean;
	className?: string;
}) {
	return (
		<span
			className={parseClassnames(
				'inline-flex items-center gap-[0.35em] text-[22px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap',
				className,
			)}
		>
			<svg
				viewBox={wordmarkLogo.viewBox}
				role="img"
				aria-label="exquis"
				className="h-[1.7em] w-auto translate-y-[0.07em]"
			>
				{wordmarkLogo.shapes.map((shape, index) => (
					<WordmarkShapeComponent key={index} shape={shape} isMono={isMono} />
				))}
			</svg>
			<span className="rounded-full bg-accent px-[0.5em] pt-[0.1em] pb-[0.18em] font-medium text-on-accent">
				hub
			</span>
		</span>
	);
}
