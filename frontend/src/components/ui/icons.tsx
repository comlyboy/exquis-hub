/* oxlint-disable react/only-export-components -- every export is a component made by createIcon */
import { type ReactNode } from 'react';

export interface IIconProps {
	className?: string;
}

function IconLayoutComponent({
	className,
	tone,
	children,
}: IIconProps & { tone?: ReactNode; children: ReactNode }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
		>
			{/* The soft shape behind the line, which gives the icon body: the same colour, lightly filled. */}
			{tone && (
				<g fill="currentColor" fillOpacity="0.18" stroke="none">
					{tone}
				</g>
			)}
			{children}
		</svg>
	);
}

/** An icon drawn as lines. With `tone`, shapes lightly filled behind the lines make it a two-tone icon. */
function createIcon(paths: ReactNode, tone?: ReactNode) {
	return function IconComponent(props: IIconProps) {
		return (
			<IconLayoutComponent {...props} tone={tone}>
				{paths}
			</IconLayoutComponent>
		);
	};
}

export const HomeIcon = createIcon(
	<path d="M3 11.5 12 4l9 7.5M5.5 10v9a1 1 0 0 0 1 1H9.5v-5.5h5V20h3a1 1 0 0 0 1-1v-9" />,
	<path d="M5.5 10.2 12 4.8l6.5 5.4V19a1 1 0 0 1-1 1h-3v-5.5h-5V20h-3a1 1 0 0 1-1-1z" />,
);
export const HelpDeskIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="9" />
		<circle cx="12" cy="12" r="3.6" />
		<path d="m5.7 5.7 3.8 3.8M14.5 14.5l3.8 3.8M18.3 5.7l-3.8 3.8M9.5 14.5l-3.8 3.8" />
	</>,
	<path
		fillRule="evenodd"
		d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2z"
	/>,
);
export const CourseIcon = createIcon(
	<>
		<path d="m12 4 10 5-10 5L2 9z" />
		<path d="M6.5 11.8V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.2M22 9v5" />
	</>,
	<path d="m12 4 10 5-10 5L2 9z" />,
);
export const PeopleIcon = createIcon(
	<>
		<circle cx="9" cy="8" r="3.8" />
		<path d="M2.5 20c0-3.6 2.8-5.8 6.5-5.8s6.5 2.2 6.5 5.8zM16.3 4.6a3.8 3.8 0 0 1 0 6.8M18 14.6c2.2.7 3.5 2.5 3.5 5.4h-3" />
	</>,
	<>
		<circle cx="9" cy="8" r="3.8" />
		<path d="M2.5 20c0-3.6 2.8-5.8 6.5-5.8s6.5 2.2 6.5 5.8z" />
	</>,
);
export const ExpenseIcon = createIcon(
	<>
		<rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />
		<circle cx="12" cy="12" r="3" />
		<path d="M6 9v.01M18 15v.01" />
	</>,
	<rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />,
);
export const AssetIcon = createIcon(
	<path d="m3.5 7.5 8.5-4.5 8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9" />,
	<path d="m3.5 7.5 8.5-4.5 8.5 4.5L12 12z" />,
);
export const ShieldIcon = createIcon(
	<>
		<path d="M12 3 4 6v6c0 4.8 3.4 7.7 8 9.2 4.6-1.5 8-4.4 8-9.2V6z" />
		<path d="m8.7 12.2 2.4 2.4 4.3-4.8" />
	</>,
	<path d="M12 3 4 6v6c0 4.8 3.4 7.7 8 9.2 4.6-1.5 8-4.4 8-9.2V6z" />,
);
export const ExportIcon = createIcon(
	<path d="M12 15.5V3.5M7.5 8 12 3.5 16.5 8M4.5 14v4.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V14" />,
);
export const FileIcon = createIcon(
	<>
		<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5" />
		<path d="M8.5 13h7M8.5 16.5h5" />
	</>,
	<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />,
);
export const BookIcon = createIcon(
	<>
		<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14.5H6.5A1.5 1.5 0 0 0 5 19z" />
		<path d="M5 19a2 2 0 0 0 1.5 2H19v-3.5M9 7.5h6" />
	</>,
	<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14.5H6.5A1.5 1.5 0 0 0 5 19z" />,
);
export const ChatIcon = createIcon(
	<>
		<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-6.5L8 20.5v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />
		<path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
	</>,
	<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-6.5L8 20.5v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />,
);
export const NewsIcon = createIcon(
	<>
		<path d="M4 5.5h12V18a1.5 1.5 0 0 0 1.5 1.5H6A2 2 0 0 1 4 17.5z" />
		<path d="M16 9.5h3.5v8a2 2 0 0 1-2 2M7.5 9h5M7.5 12h5M7.5 15h3" />
	</>,
	<path d="M4 5.5h12V18a1.5 1.5 0 0 0 1.5 1.5H6A2 2 0 0 1 4 17.5z" />,
);
export const MailIcon = createIcon(
	<>
		<rect x="2.5" y="5" width="19" height="14" rx="3" />
		<path d="m3.5 8 8.5 6 8.5-6" />
	</>,
	<rect x="2.5" y="5" width="19" height="14" rx="3" />,
);
export const EditIcon = createIcon(
	<path d="M4 20l1-4.2L16.3 4.5a2.1 2.1 0 0 1 3 3L8 18.8zM14.5 6.3l3.2 3.2" />,
	<path d="M4 20l1-4.2L16.3 4.5a2.1 2.1 0 0 1 3 3L8 18.8z" />,
);
export const AlertIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="M12 7.5v5.5M12 16.4v.01" />
	</>,
	<circle cx="12" cy="12" r="9" />,
);
export const BellIcon = createIcon(
	<path d="M5.5 16.5V10a6.5 6.5 0 0 1 13 0v6.5l1.8 2H3.7zM9.5 21h5" />,
	<path d="M5.5 16.5V10a6.5 6.5 0 0 1 13 0v6.5l1.8 2H3.7z" />,
);
export const PlusIcon = createIcon(<path d="M12 4.5v15M4.5 12h15" />);
export const SidebarIcon = createIcon(
	<path d="M4.5 5h15a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9.5 5v14" />,
	<path d="M4.5 5H9.5v14H4.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
);
export const TourIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="m15.8 8.2-2 5.6-5.6 2 2-5.6z" />
	</>,
	<circle cx="12" cy="12" r="9" />,
);
export const MenuIcon = createIcon(<path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = createIcon(<path d="M6 6l12 12M18 6 6 18" />);
export const SunIcon = createIcon(
	<>
		<circle cx="12" cy="12" r="4.2" />
		<path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5 7 7M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" />
	</>,
	<circle cx="12" cy="12" r="4.2" />,
);
export const MoonIcon = createIcon(
	<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />,
	<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />,
);
export const ArrowIcon = createIcon(<path d="M7 17 17 7M8.5 7H17v8.5" />);
export const ChevronDownIcon = createIcon(<path d="m6 9 6 6 6-6" />);
export const ChevronLeftIcon = createIcon(<path d="m15 6-6 6 6 6" />);
export const ChevronRightIcon = createIcon(<path d="m9 6 6 6-6 6" />);
export const CheckIcon = createIcon(<path d="m5 12.5 4.5 4.5L19 7" />);
export const PlayIcon = createIcon(
	<path d="M8 5.5v13l10.5-6.5z" />,
	<path d="M8 5.5v13l10.5-6.5z" />,
);
export const EyeIcon = createIcon(
	<>
		<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
		<circle cx="12" cy="12" r="2.8" />
	</>,
	<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />,
);
export const EyeOffIcon = createIcon(
	<>
		<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
		<circle cx="12" cy="12" r="2.8" />
		<path d="m4 4 16 16" />
	</>,
	<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />,
);
export const SearchIcon = createIcon(
	<>
		<circle cx="11" cy="11" r="6.5" />
		<path d="m16 16 4.5 4.5" />
	</>,
	<circle cx="11" cy="11" r="6.5" />,
);
