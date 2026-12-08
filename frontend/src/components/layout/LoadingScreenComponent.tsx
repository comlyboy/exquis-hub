import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';

/** Shown for the moment it takes to read the saved session. */
export function LoadingScreenComponent() {
	return (
		<div
			role="status"
			aria-label="Loading"
			className="grid min-h-dvh place-items-center"
		>
			<BrandWordmarkComponent className="animate-pulse" />
		</div>
	);
}
