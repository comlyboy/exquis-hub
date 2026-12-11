import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { ArrowIcon } from '@/components/ui/icons';

export interface IHomeListItem {
	key: string;
	title: string;
	detail: string;
	/** Makes the whole row a link. */
	to?: string;
	/** Shown at the right instead of the arrow, such as a status. */
	aside?: ReactNode;
}

export function HomeListComponent({
	items,
	emptyMessage,
}: {
	items: IHomeListItem[];
	emptyMessage: string;
}) {
	if (!items.length) return <p className="text-mute">{emptyMessage}</p>;

	return (
		<ul className="flex flex-col divide-y divide-rule">
			{items.map((item) => {
				const content = (
					<>
						<span className="flex min-w-0 flex-1 flex-col">
							<span className="text-[17px]">{item.title}</span>
							<span className="text-[13px] text-mute">{item.detail}</span>
						</span>
						{item.aside ??
							(item.to && (
								<ArrowIcon className="size-5.5 shrink-0 text-mute" />
							))}
					</>
				);
				return (
					<li key={item.key}>
						{item.to ? (
							<Link
								to={item.to}
								className="flex items-center gap-3 py-3 hover:text-link"
							>
								{content}
							</Link>
						) : (
							<span className="flex items-center gap-3 py-3">{content}</span>
						)}
					</li>
				);
			})}
		</ul>
	);
}
