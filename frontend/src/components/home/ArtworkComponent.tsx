import { type ArtName } from '@/data/home';

/** Drawn stand-ins for news and guideline photographs. Swap for real images when there are some. */
export function ArtworkComponent({ art }: { art: ArtName }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 400 260"
			preserveAspectRatio="xMidYMid slice"
			className="absolute inset-0 size-full"
		>
			<rect width="400" height="260" fill="#24272d" />
			{art === 'people' && (
				<>
					<circle cx="300" cy="90" r="120" fill="#0080ff" opacity="0.85" />
					<circle cx="250" cy="150" r="26" fill="#f73366" />
					<circle cx="318" cy="132" r="32" fill="#0a4d99" />
					<circle cx="372" cy="168" r="22" fill="#f73366" />
					<path
						d="M205 260c0-45 22-70 45-70s45 25 45 70zM268 260c0-52 22-82 50-82s50 30 50 82z"
						fill="#111112"
					/>
				</>
			)}
			{art === 'route' && (
				<>
					<path
						d="M30 200C110 60 220 230 370 50"
						fill="none"
						stroke="#0080ff"
						strokeWidth="5"
						strokeDasharray="2 14"
						strokeLinecap="round"
					/>
					<circle cx="30" cy="200" r="11" fill="#f73366" />
					<circle cx="370" cy="50" r="15" fill="#f73366" />
					<circle
						cx="215"
						cy="140"
						r="90"
						fill="none"
						stroke="#4a5160"
						strokeWidth="2"
					/>
					<ellipse
						cx="215"
						cy="140"
						rx="40"
						ry="90"
						fill="none"
						stroke="#4a5160"
						strokeWidth="2"
					/>
				</>
			)}
			{art === 'desk' && (
				<>
					<rect
						x="190"
						y="60"
						width="150"
						height="100"
						rx="12"
						fill="#0080ff"
					/>
					<rect x="206" y="78" width="90" height="10" rx="5" fill="#cfe6ff" />
					<rect x="206" y="100" width="118" height="8" rx="4" fill="#0a4d99" />
					<rect x="206" y="118" width="100" height="8" rx="4" fill="#0a4d99" />
					<rect x="150" y="176" width="250" height="14" rx="7" fill="#4a5160" />
					<circle cx="368" cy="146" r="22" fill="#f73366" />
				</>
			)}
			{/* Darkens the side the words sit on, so white text stays readable over any picture. */}
			<defs>
				<linearGradient id="artwork-shade" x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor="#111112" stopOpacity="0.6" />
					<stop offset="0.6" stopColor="#111112" stopOpacity="0.2" />
					<stop offset="1" stopColor="#111112" stopOpacity="0" />
				</linearGradient>
			</defs>
			<rect width="400" height="260" fill="url(#artwork-shade)" />
		</svg>
	);
}
