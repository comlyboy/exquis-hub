import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { PageShimmerComponent } from '@/components/ui/PageShimmerComponent';
import { ShimmerComponent } from '@/components/ui/ShimmerComponent';
import { shimmerFor } from '@/lib/shimmer';

/** Shown while the saved session is read: the sidebar's and the top bar's outline around the page's own placeholder. */
export function LoadingScreenComponent() {
	return (
		<div className="min-h-dvh lg:flex">
			<aside className="hidden w-56 shrink-0 p-3 pr-0 lg:block">
				<div className="flex h-[calc(100dvh-1.5rem)] flex-col gap-4 rounded-[20px] border border-rule bg-panel p-3">
					<div className="px-3 pt-1.5">
						<BrandWordmarkComponent className="text-[16px]" />
					</div>
					<div className="flex flex-col gap-2">
						{Array.from({ length: 8 }, (_, index) => (
							<ShimmerComponent key={index} className="h-9 w-full" />
						))}
					</div>
				</div>
			</aside>
			<div className="min-w-0 flex-1">
				<div className="mx-4 mt-4 mb-5 flex items-center justify-between gap-3 rounded-4xl border border-rule bg-panel px-3 py-2.5 sm:mx-10 sm:px-5 lg:hidden">
					<div className="flex items-center gap-3">
						<ShimmerComponent className="size-12" />
						<BrandWordmarkComponent className="text-[16px]" />
					</div>
					<ShimmerComponent className="size-12" />
				</div>
				<div className="px-4 pt-2 pb-12 sm:px-10 lg:pt-8">
					<PageShimmerComponent
						variant={shimmerFor(window.location.pathname)}
					/>
				</div>
			</div>
		</div>
	);
}
