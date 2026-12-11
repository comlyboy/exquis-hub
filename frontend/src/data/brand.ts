/**
 * Exquis logo geometry, drawn from clean shapes (true arcs, straight edges, even stroke widths) after the supplied
 * artwork. Plain data with no imports, so the components render it and a script can write the static SVG files.
 */

export const brandColors = {
	cyan: '#29bdeb',
	orange: '#f08d1e',
	pink: '#f73366',
	blue: '#0080ff',
	teal: '#00c0ab',
	purple: '#595acd',
} as const;

/** Text and icon colour that stays readable when a brand colour is used as a background. */
export const brandColorsOnBackground: Record<keyof typeof brandColors, string> =
	{
		cyan: '#1a1a1a',
		orange: '#1a1a1a',
		pink: '#ffffff',
		teal: '#1a1a1a',
		blue: '#ffffff',
		purple: '#ffffff',
	};

export interface IBrandShape {
	tag: 'path' | 'rect' | 'ellipse' | 'circle';
	attributes: Record<string, string | number>;
	/** Which brand colour paints it, as a fill or as a stroke. */
	color: keyof typeof brandColors;
	paint: 'fill' | 'stroke';
}

function roundedRectangle(
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
) {
	const right = x + width;
	const bottom = y + height;
	return (
		`M${x + radius} ${y}H${right - radius}A${radius} ${radius} 0 0 1 ${right} ${y + radius}` +
		`V${bottom - radius}A${radius} ${radius} 0 0 1 ${right - radius} ${bottom}` +
		`H${x + radius}A${radius} ${radius} 0 0 1 ${x} ${bottom - radius}` +
		`V${y + radius}A${radius} ${radius} 0 0 1 ${x + radius} ${y}Z`
	);
}

const stroke = (width: number) => ({
	fill: 'none',
	strokeWidth: width,
	strokeLinecap: 'round',
	strokeLinejoin: 'round',
});

/** The wordmark, letter by letter. */
export const wordmarkLogo: { viewBox: string; shapes: IBrandShape[] } = {
	viewBox: '0 0 150 61',
	shapes: [
		{
			tag: 'path',
			color: 'blue',
			paint: 'stroke',
			attributes: {
				d: 'M18.6 28.7H28.2A11.8 12.9 0 1 0 26.5 35.3',
				...stroke(5.6),
			},
		},
		{
			tag: 'path',
			color: 'purple',
			paint: 'fill',
			attributes: { d: 'M28 13H35.8L54.5 44.5H46.8Z' },
		},
		{
			tag: 'path',
			color: 'purple',
			paint: 'fill',
			attributes: { d: 'M47 13H54L36 44.5H28Z' },
		},
		{
			tag: 'ellipse',
			color: 'pink',
			paint: 'stroke',
			attributes: { cx: 65.5, cy: 29, rx: 12.1, ry: 13.2, ...stroke(5.6) },
		},
		{
			tag: 'rect',
			color: 'pink',
			paint: 'fill',
			attributes: { x: 74.8, y: 13, width: 5.6, height: 44.5 },
		},
		{
			tag: 'path',
			color: 'cyan',
			paint: 'stroke',
			attributes: {
				d: 'M86.8 13V30.5A10.75 11.2 0 0 0 108.3 30.5V13',
				...stroke(5.6),
				strokeLinecap: 'butt',
			},
		},
		{
			tag: 'rect',
			color: 'cyan',
			paint: 'fill',
			attributes: { x: 105.5, y: 13, width: 5.6, height: 31.5 },
		},
		{
			tag: 'rect',
			color: 'orange',
			paint: 'fill',
			attributes: { x: 115.4, y: 13, width: 5.6, height: 31.5 },
		},
		{
			tag: 'circle',
			color: 'orange',
			paint: 'fill',
			attributes: { cx: 118.2, cy: 5.7, r: 4.1 },
		},
		{
			tag: 'path',
			color: 'teal',
			paint: 'stroke',
			attributes: {
				d: 'M143.2 21.3C141.5 17.6 137.8 15.8 134.5 15.8C129.8 15.8 127 18.4 127 22C127 25.5 129.8 27.2 135 28.7C140.7 30.3 145.3 32.1 145.3 36.4C145.3 40 141.7 42.2 137.2 42.2C133.4 42.2 129.5 40.6 126.8 37.2',
				...stroke(5.6),
			},
		},
	],
};

/** The icon: a rounded frame and an "e", each cut into brand-coloured pieces by the polygons in `clips`. */
export const iconLogo = {
	viewBox: '0 0 156 155.5',
	frameOutline:
		roundedRectangle(2, 2, 152, 151.5, 20) +
		roundedRectangle(19, 18.5, 119, 118.5, 7),
	/** The white tile inside the frame. */
	tile: { x: 19, y: 18.5, width: 119, height: 118.5, radius: 7 },
	letterPath: 'M84 77.5H109.5M109.5 77.5A29.5 29.5 0 1 0 103.2 95.7',
	letterWidth: 12,
	clips: {
		'frame-cyan': '-5,-5 77.5,-5 77.5,44 19,44 -5,31.4',
		'frame-orange': '77.5,-5 161,-5 161,29 138,42 77.5,42',
		'frame-blue': '161,29 138,42 138,113 161,124.5',
		'frame-teal': '77.5,160 161,160 161,124.5 138,113 77.5,113',
		'frame-purple': '-5,122.3 19,110 19,113 77.5,113 77.5,160 -5,160',
		'frame-pink': '-5,31.4 19,44 19,110 -5,122.3',
		'letter-cyan': '77.5,0 77.5,77.5 7,42.5 -10,42.5 -10,0',
		'letter-orange': '77.5,0 200,0 200,34 147,34 96.7,66.7 96.7,71.5 77.5,71.5',
		'letter-blue': '147,34 96.7,66.7 96.7,71.5 70,71.5 70,100 200,100 200,34',
		'letter-pink': '77.5,77.5 7,42.5 -10,42.5 -10,115 9.4,115',
		'letter-purple': '75,77.5 9.4,115 -10,115 -10,200 75,200',
		'letter-teal': '75,84 75,200 200,200 200,84',
	},
	frameParts: [
		{ color: 'cyan', clip: 'frame-cyan' },
		{ color: 'orange', clip: 'frame-orange' },
		{ color: 'blue', clip: 'frame-blue' },
		{ color: 'teal', clip: 'frame-teal' },
		{ color: 'purple', clip: 'frame-purple' },
		{ color: 'pink', clip: 'frame-pink' },
	],
	letterParts: [
		{ color: 'cyan', clip: 'letter-cyan' },
		{ color: 'orange', clip: 'letter-orange' },
		{ color: 'blue', clip: 'letter-blue' },
		{ color: 'pink', clip: 'letter-pink' },
		{ color: 'purple', clip: 'letter-purple' },
		{ color: 'teal', clip: 'letter-teal' },
	],
} as const;
