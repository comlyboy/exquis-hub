import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';

interface IHomeSectionLayoutComponentProps {
	title: string;
	/** Where "See all" goes. */
	to?: string;
	className?: string;
	children: ReactNode;
}

export function HomeSectionLayoutComponent({
	title,
	to,
	className,
	children,
}: IHomeSectionLayoutComponentProps) {
	return (
		<CardLayoutComponent className={parseClassnames('gap-4', className)}>
			<div className="flex items-baseline justify-between gap-3">
				<h2 className="text-2xl font-light">{title}</h2>
				{to && (
					<Link
						to={to}
						aria-label={`See all: ${title}`}
						className="text-sm font-medium text-link hover:underline"
					>
						See all
					</Link>
				)}
			</div>
			{children}
		</CardLayoutComponent>
	);
}
