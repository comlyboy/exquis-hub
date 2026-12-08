import { type ReactNode } from 'react';

interface IPageHeaderComponentProps {
	eyebrow: string;
	title: string;
	description?: string;
	/** Page actions, shown to the right of the title. */
	children?: ReactNode;
}

export function PageHeaderComponent({
	eyebrow,
	title,
	description,
	children,
}: IPageHeaderComponentProps) {
	return (
		<header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
			<div className="min-w-0">
				<p className="font-code text-xs tracking-[0.06em] text-mute uppercase">
					{eyebrow}
				</p>
				<h1 className="mt-1.5 text-[clamp(28px,3vw,34px)] leading-[1.1] font-bold tracking-[-0.04em] text-balance">
					{title}
				</h1>
				{description && (
					<p className="mt-1.5 max-w-2xl text-mute">{description}</p>
				)}
			</div>
			{children && (
				<div className="flex flex-wrap items-center gap-3">{children}</div>
			)}
		</header>
	);
}
