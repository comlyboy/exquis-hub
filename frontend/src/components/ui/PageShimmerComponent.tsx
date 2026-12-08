import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ShimmerComponent } from '@/components/ui/ShimmerComponent';
import { type ShimmerVariant } from '@/lib/shimmer';

const range = (count: number) =>
	Array.from({ length: count }, (_, index) => index);

function CardShimmerComponent({
	lines = 3,
	className,
}: {
	lines?: number;
	className?: string;
}) {
	return (
		<CardLayoutComponent className={parseClassnames('gap-4', className)}>
			<ShimmerComponent className="h-7 w-2/5" />
			{range(lines).map((line) => (
				<div key={line} className="flex flex-col gap-2">
					<ShimmerComponent className="h-4 w-4/5" />
					<ShimmerComponent className="h-3 w-1/2" />
				</div>
			))}
		</CardLayoutComponent>
	);
}

/** Stands in for a whole page while its records load. */
export function PageShimmerComponent({ variant }: { variant: ShimmerVariant }) {
	return (
		<div
			role="status"
			aria-label="Loading page"
			className="flex flex-col gap-7"
		>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<ShimmerComponent className="h-11 w-64" />
				<ShimmerComponent className="h-12 w-40" />
			</div>

			{variant === 'home' && (
				<>
					<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
						<ShimmerComponent className="h-80 rounded-[32px]" />
						<div className="flex flex-col gap-5">
							<ShimmerComponent className="h-38 rounded-[32px]" />
							<ShimmerComponent className="h-38 rounded-[32px]" />
						</div>
					</div>
					<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
						<CardShimmerComponent />
						<CardShimmerComponent lines={5} />
					</div>
				</>
			)}

			{variant === 'list' && (
				<>
					<div className="flex flex-wrap gap-2.5">
						{range(4).map((tab) => (
							<ShimmerComponent key={tab} className="h-12 w-28" />
						))}
					</div>
					<div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
						<div className="flex flex-col gap-2.5">
							{range(6).map((row) => (
								<div
									key={row}
									className="flex items-center gap-4 rounded-[40px] border border-rule bg-panel px-6 py-4"
								>
									<ShimmerComponent className="size-10 shrink-0" />
									<div className="flex flex-1 flex-col gap-2">
										<ShimmerComponent className="h-4 w-3/5" />
										<ShimmerComponent className="h-3 w-2/5" />
									</div>
									<ShimmerComponent className="h-4 w-20" />
								</div>
							))}
						</div>
						<CardShimmerComponent />
					</div>
				</>
			)}

			{variant === 'cards' && (
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
					{range(8).map((card) => (
						<CardShimmerComponent key={card} lines={2} />
					))}
				</div>
			)}

			{variant === 'detail' && (
				<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
					<CardLayoutComponent>
						<ShimmerComponent className="h-72 rounded-3xl" />
						<ShimmerComponent className="h-7 w-2/5" />
						<ShimmerComponent className="h-4 w-4/5" />
					</CardLayoutComponent>
					<CardShimmerComponent lines={5} />
				</div>
			)}
		</div>
	);
}
