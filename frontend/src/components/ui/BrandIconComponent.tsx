import { brandColors, iconLogo } from '@/data/brand';

/**
 * The Exquis icon. Coloured by default, on its own white tile so it reads on any surface. With `isMono` it is one
 * colour (the text colour) and the tile is dropped, to sit quietly in the app's black and white.
 */
export function BrandIconComponent({
	isMono = false,
	className,
}: {
	isMono?: boolean;
	className?: string;
}) {
	return (
		<svg
			viewBox={iconLogo.viewBox}
			role="img"
			aria-label="Exquis"
			className={className ?? 'size-8'}
		>
			{isMono ? (
				<>
					<path
						d={iconLogo.frameOutline}
						fillRule="evenodd"
						fill="currentColor"
					/>
					<path
						d={iconLogo.letterPath}
						fill="none"
						stroke="currentColor"
						strokeWidth={iconLogo.letterWidth}
						strokeLinecap="round"
					/>
				</>
			) : (
				<>
					<defs>
						{Object.entries(iconLogo.clips).map(([id, points]) => (
							<clipPath key={id} id={`exquis-${id}`}>
								<polygon points={points} />
							</clipPath>
						))}
					</defs>
					<rect
						x={iconLogo.tile.x}
						y={iconLogo.tile.y}
						width={iconLogo.tile.width}
						height={iconLogo.tile.height}
						rx={iconLogo.tile.radius}
						fill="#fff"
					/>
					{iconLogo.frameParts.map((part) => (
						<path
							key={part.clip}
							d={iconLogo.frameOutline}
							fillRule="evenodd"
							fill={brandColors[part.color]}
							clipPath={`url(#exquis-${part.clip})`}
						/>
					))}
					{iconLogo.letterParts.map((part) => (
						<path
							key={part.clip}
							d={iconLogo.letterPath}
							fill="none"
							stroke={brandColors[part.color]}
							strokeWidth={iconLogo.letterWidth}
							strokeLinecap="round"
							clipPath={`url(#exquis-${part.clip})`}
						/>
					))}
				</>
			)}
		</svg>
	);
}
