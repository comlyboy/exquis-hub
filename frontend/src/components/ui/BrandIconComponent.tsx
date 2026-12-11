import { iconLogo, iconTile } from '@/data/brand';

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
			{!isMono && (
				<rect
					x={iconTile.x}
					y={iconTile.y}
					width={iconTile.width}
					height={iconTile.height}
					rx={iconTile.radius}
					fill="#fff"
				/>
			)}
			{iconLogo.layers.map((layer) => (
				<path
					key={layer.color}
					d={layer.d}
					transform={layer.transform}
					fill={isMono ? 'currentColor' : layer.color}
				/>
			))}
		</svg>
	);
}
