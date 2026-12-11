/* oxlint-disable react/only-export-components -- every export is a component made by createIcon */
import { type ReactNode } from 'react';

export interface IIconProps {
	className?: string;
}

function IconLayoutComponent({
	className,
	children,
}: IIconProps & { children: ReactNode }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
		>
			{children}
		</svg>
	);
}

function createIcon(paths: ReactNode) {
	return function IconComponent(props: IIconProps) {
		return <IconLayoutComponent {...props}>{paths}</IconLayoutComponent>;
	};
}

export const HomeIcon = createIcon(
	<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
);
export const HelpDeskIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="9" />
		<circle cx="12" cy="12" r="3.5" />
		<path d="m5.6 5.6 4 4M14.4 14.4l4 4M18.4 5.6l-4 4M9.6 14.4l-4 4" />
	</>,
);
export const CourseIcon = createIcon(
	<path d="m12 4 10 5-10 5L2 9zM6 12v5c3 3 9 3 12 0v-5" />,
);
export const PeopleIcon = createIcon(
	<>
		<circle cx="9" cy="8" r="3.5" />
		<path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c2 .8 3 2.5 3 5" />
	</>,
);
export const ExpenseIcon = createIcon(
	<>
		<rect x="3" y="6" width="18" height="12" rx="2" />
		<circle cx="12" cy="12" r="2.5" />
	</>,
);
export const AssetIcon = createIcon(
	<path d="m4 8 8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" />,
);
export const ShieldIcon = createIcon(
	<path d="M12 3 4 6v6c0 5 3.5 7.5 8 9 4.5-1.5 8-4 8-9V6z" />,
);
export const ExportIcon = createIcon(
	<path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" />,
);
export const FileIcon = createIcon(<path d="M6 3h8l5 5v13H6zM14 3v5h5" />);
export const BookIcon = createIcon(
	<>
		<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
		<path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" />
		<path d="M9 7.5h6" />
	</>,
);
export const ChatIcon = createIcon(
	<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-7l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z" />,
);
export const NewsIcon = createIcon(
	<>
		<path d="M4 5h12v14H6a2 2 0 0 1-2-2z" />
		<path d="M16 9h4v8a2 2 0 0 1-2 2h-2" />
		<path d="M7 9h6M7 12h6M7 15h4" />
	</>,
);
export const MailIcon = createIcon(
	<>
		<rect x="3" y="5" width="18" height="14" rx="3" />
		<path d="m4 8 8 6 8-6" />
	</>,
);
export const EditIcon = createIcon(<path d="M4 20h16M6 16l1-4 9-9 3 3-9 9z" />);
export const AlertIcon = createIcon(
	<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5v5.5M12 16.5v.01" />,
);
export const BellIcon = createIcon(
	<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" />,
);
export const PlusIcon = createIcon(<path d="M12 5v14M5 12h14" />);
export const SidebarIcon = createIcon(<path d="M4 5h16v14H4zM9 5v14" />);
export const TourIcon = createIcon(
	<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z" />,
);
export const MenuIcon = createIcon(<path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = createIcon(<path d="M6 6l12 12M18 6 6 18" />);
export const SunIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="4" />
		<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
	</>,
);
export const MoonIcon = createIcon(
	<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
);
export const ArrowIcon = createIcon(<path d="M7 17 17 7M9 7h8v8" />);
export const ChevronDownIcon = createIcon(<path d="m6 9 6 6 6-6" />);
export const ChevronLeftIcon = createIcon(<path d="m15 6-6 6 6 6" />);
export const ChevronRightIcon = createIcon(<path d="m9 6 6 6-6 6" />);
export const CheckIcon = createIcon(<path d="m5 12.5 4.5 4.5L19 7" />);
export const PlayIcon = createIcon(<path d="M9 6v12l9-6z" />);
export const SearchIcon = createIcon(
	<>
		<circle cx="11" cy="11" r="6.5" />
		<path d="m16 16 4 4" />
	</>,
);
