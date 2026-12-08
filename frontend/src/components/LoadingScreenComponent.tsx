import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
import { ShimmerComponent } from '@/components/ui/ShimmerComponent';
import { shimmerFor } from '@/lib/shimmer';

/** Shown while the saved session is read: the header's outline above the page's own placeholder. */
export function LoadingScreenComponent() {
	return (
		<div className="min-h-dvh">
			<div className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-[32px] border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5">
				<BrandWordmarkComponent />
				<ShimmerComponent className="hidden h-11 w-1/2 lg:block" />
				<ShimmerComponent className="size-12" />
			</div>
			<div className="px-4 pt-2 pb-12 sm:px-10">
				<PageShimmerComponent variant={shimmerFor(window.location.pathname)} />
			</div>
		</div>
	);
}
