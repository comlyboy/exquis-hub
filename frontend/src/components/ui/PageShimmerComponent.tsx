import { type ReactNode } from 'react';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ShimmerComponent } from '@/components/ui/ShimmerComponent';
import { type ShimmerVariant } from '@/lib/shimmer';
import { parseClassnames } from '@/utils/parseClassnames';

const range = (count: number) =>
	Array.from({ length: count }, (_, index) => index);

const listWithPanel =
	'grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]';
const mainWithSide =
	'grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]';
const cardGrid = 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4';

/* The pieces pages are made of. */

function HeadingShimmerComponent({ actions }: { actions: number }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<ShimmerComponent className="h-9 w-56" />
			<div className="flex flex-wrap gap-2">
				{range(actions).map((action) => (
					<ShimmerComponent key={action} className="h-10 w-32" />
				))}
				<ShimmerComponent className="hidden size-10 lg:block" />
			</div>
		</div>
	);
}

function TabsShimmerComponent({ count }: { count: number }) {
	return (
		<div className="flex flex-wrap gap-2.5">
			{range(count).map((tab) => (
				<ShimmerComponent key={tab} className="h-12 w-28" />
			))}
		</div>
	);
}

function TextShimmerComponent({ lines }: { lines: number }) {
	return range(lines).map((line) => (
		<div key={line} className="flex flex-col gap-2">
			<ShimmerComponent className="h-4 w-4/5" />
			<ShimmerComponent className="h-3 w-1/2" />
		</div>
	));
}

function CardShimmerComponent({
	lines = 3,
	className,
	children,
}: {
	lines?: number;
	className?: string;
	children?: ReactNode;
}) {
	return (
		<CardLayoutComponent className={parseClassnames('gap-4', className)}>
			<ShimmerComponent className="h-7 w-2/5" />
			{children}
			<TextShimmerComponent lines={lines} />
		</CardLayoutComponent>
	);
}

function RowsShimmerComponent({ count }: { count: number }) {
	return (
		<div className="flex flex-col gap-2.5">
			{range(count).map((row) => (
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
	);
}

function ChipsShimmerComponent({ count }: { count: number }) {
	return (
		<div className="flex flex-wrap gap-2.5">
			{range(count).map((chip) => (
				<ShimmerComponent key={chip} className="h-12 w-36" />
			))}
		</div>
	);
}

/* One layout per page. */

const layouts: Record<ShimmerVariant, () => ReactNode> = {
	home: () => (
		<>
			<HeadingShimmerComponent actions={3} />
			<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<ShimmerComponent className="h-80 rounded-[20px]" />
				<div className="flex flex-col gap-5">
					<ShimmerComponent className="h-38 rounded-[20px]" />
					<ShimmerComponent className="h-38 rounded-[20px]" />
				</div>
			</div>
			<div className={mainWithSide}>
				<CardShimmerComponent>
					<ShimmerComponent className="h-14" />
					<ChipsShimmerComponent count={4} />
				</CardShimmerComponent>
				<CardShimmerComponent lines={5} />
			</div>
		</>
	),
	'help-desk': () => (
		<>
			<HeadingShimmerComponent actions={2} />
			<TabsShimmerComponent count={4} />
			<div className={listWithPanel}>
				<RowsShimmerComponent count={6} />
				<CardShimmerComponent lines={1}>
					<ChipsShimmerComponent count={3} />
				</CardShimmerComponent>
			</div>
		</>
	),
	expenses: () => (
		<>
			<HeadingShimmerComponent actions={2} />
			<TabsShimmerComponent count={5} />
			<div className={listWithPanel}>
				<RowsShimmerComponent count={5} />
				<CardShimmerComponent lines={0}>
					<ChipsShimmerComponent count={3} />
					<ShimmerComponent className="h-14 w-40" />
				</CardShimmerComponent>
			</div>
		</>
	),
	users: () => (
		<>
			<HeadingShimmerComponent actions={2} />
			<TabsShimmerComponent count={2} />
			<RowsShimmerComponent count={6} />
		</>
	),
	upskill: () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<TabsShimmerComponent count={7} />
			<div className={mainWithSide}>
				<CardShimmerComponent>
					<ShimmerComponent className="h-8 rounded-md" />
				</CardShimmerComponent>
				<CardShimmerComponent />
			</div>
		</>
	),
	'upskill-list': () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<TabsShimmerComponent count={7} />
			<RowsShimmerComponent count={5} />
		</>
	),
	'upskill-cards': () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<TabsShimmerComponent count={7} />
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
				{range(3).map((card) => (
					<CardShimmerComponent key={card} />
				))}
			</div>
		</>
	),
	'upskill-form': () => (
		<>
			<HeadingShimmerComponent actions={0} />
			<TabsShimmerComponent count={7} />
			<CardLayoutComponent className="w-full max-w-3xl">
				{range(4).map((field) => (
					<ShimmerComponent key={field} className="h-13" />
				))}
			</CardLayoutComponent>
		</>
	),
	profile: () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<div className={mainWithSide}>
				<CardShimmerComponent lines={5} />
				<CardShimmerComponent lines={2} />
			</div>
		</>
	),
	assets: () => (
		<>
			<HeadingShimmerComponent actions={2} />
			<TabsShimmerComponent count={4} />
			<div className={cardGrid}>
				{range(8).map((card) => (
					<CardShimmerComponent key={card} lines={2} />
				))}
			</div>
		</>
	),
	roles: () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<TabsShimmerComponent count={2} />
			<div className={cardGrid}>
				{range(7).map((card) => (
					<CardShimmerComponent key={card} lines={1}>
						<ShimmerComponent className="h-2" />
					</CardShimmerComponent>
				))}
			</div>
		</>
	),
	hr: () => (
		<>
			<HeadingShimmerComponent actions={2} />
			<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
				<CardLayoutComponent>
					<ShimmerComponent className="h-7 w-2/5" />
					<div className="grid grid-cols-7 gap-3">
						{range(35).map((day) => (
							<ShimmerComponent key={day} className="h-8" />
						))}
					</div>
				</CardLayoutComponent>
				<CardShimmerComponent lines={0}>
					{range(3).map((request) => (
						<ShimmerComponent key={request} className="h-18" />
					))}
				</CardShimmerComponent>
			</div>
			<div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
				{range(2).map((starter) => (
					<CardShimmerComponent key={starter} lines={0}>
						<ChipsShimmerComponent count={5} />
					</CardShimmerComponent>
				))}
			</div>
		</>
	),
	'role-detail': () => (
		<>
			<HeadingShimmerComponent actions={3} />
			<div className={mainWithSide}>
				<CardShimmerComponent lines={0}>
					<ChipsShimmerComponent count={12} />
				</CardShimmerComponent>
				<CardShimmerComponent lines={3} />
			</div>
		</>
	),
	'role-add': () => (
		<>
			<HeadingShimmerComponent actions={1} />
			<CardLayoutComponent className="w-full max-w-3xl">
				<ShimmerComponent className="h-13" />
				<ShimmerComponent className="h-13" />
				{range(5).map((permission) => (
					<ShimmerComponent key={permission} className="h-17" />
				))}
			</CardLayoutComponent>
		</>
	),
	none: () => <HeadingShimmerComponent actions={0} />,
};

/** Stands in for a whole page while its records load. */
export function PageShimmerComponent({ variant }: { variant: ShimmerVariant }) {
	return (
		<div
			role="status"
			aria-label="Loading page"
			className="flex flex-col gap-7"
		>
			{layouts[variant]()}
		</div>
	);
}
