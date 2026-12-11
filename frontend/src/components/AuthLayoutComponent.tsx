import { type ReactNode } from 'react';

import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';

interface IAuthLayoutComponentProps {
	title: string;
	subtitle: string;
	children: ReactNode;
	/** The small line at the bottom of the form side. */
	footer?: string;
}

const highlights = [
	{ title: 'IT help desk', detail: 'Raise and follow tickets' },
	{ title: 'Upskill', detail: 'Plan what you learn' },
	{ title: 'HR', detail: 'Leave and onboarding' },
	{ title: 'Expenses', detail: 'Claim and get paid' },
	{ title: 'Assets', detail: 'Know what you hold' },
];

/** Signed-out pages: the accent panel on the left, the form on the right. */
export function AuthLayoutComponent({
	title,
	subtitle,
	children,
	footer = 'By invitation only. Your administrator creates your account.',
}: IAuthLayoutComponentProps) {
	return (
		<div className="grid min-h-dvh gap-5 p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
			<main className="flex flex-col lg:order-2 px-[clamp(4px,3vw,40px)] py-4">
				<BrandWordmarkComponent className="text-[26px]" />
				<div className="mx-auto my-auto w-full max-w-100 py-12">
					<h1 className="text-[56px] leading-[1.05] font-extralight tracking-[-0.02em]">
						{title}
					</h1>
					<p className="mt-3 mb-7 text-mute">{subtitle}</p>
					{children}
				</div>
				<p className="text-sm text-mute">{footer}</p>
			</main>
			<aside className="hidden lg:order-1 flex-col justify-between gap-8 rounded-[48px] bg-accent p-14 text-on-accent lg:flex">
				<p className="max-w-130 text-[56px] leading-[1.08] font-light tracking-[-0.02em]">
					Your whole company, beautifully in order.
				</p>
				<div className="flex flex-wrap gap-3">
					{highlights.map((highlight) => (
						<ChipComponent key={highlight.title} {...highlight} />
					))}
				</div>
				<div className="flex flex-wrap items-center justify-between gap-4 rounded-[36px] bg-deep px-8 py-7 text-chip">
					<span className="flex flex-col">
						<span className="opacity-65">Town hall</span>
						<span className="text-5xl font-extralight">11:00</span>
					</span>
					<span>
						Friday, 11 December
						<br />
						<span className="opacity-65">Main room and online</span>
					</span>
				</div>
			</aside>
		</div>
	);
}
