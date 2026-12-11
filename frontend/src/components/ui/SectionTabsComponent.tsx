import { type ReactNode } from 'react';
import { NavLink } from 'react-router';

import { pillClassNames, pillRowClassNames } from '@/utils/pillClassNames';

export interface ISectionTab {
	label: string;
	to: string;
	/** Matches only this exact address, for a section whose address is the start of the others. */
	end?: boolean;
	/** A small count shown beside the name, such as unread chats. Hidden at zero. */
	badge?: number;
}

/** The sections of a module as pills under its title, one of them current. Real links, so each opens in a new tab. */
export function SectionTabsComponent({
	label,
	sections,
}: {
	label: string;
	sections: ISectionTab[];
}): ReactNode {
	return (
		<nav aria-label={label} className={pillRowClassNames}>
			{sections.map((section) => (
				<NavLink
					key={section.to}
					to={section.to}
					end={section.end ?? true}
					className={({ isActive }) => pillClassNames(isActive)}
				>
					{section.label}
					{section.badge !== undefined && section.badge > 0 && (
						<span className="rounded-full bg-accent px-2 text-[12px] text-on-accent">
							{section.badge}
						</span>
					)}
				</NavLink>
			))}
		</nav>
	);
}
