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
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
		>
			{children}
		</svg>
	);
}

export const HomeIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5" />
	</IconLayoutComponent>
);
export const PeopleIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<circle cx="9" cy="8" r="3.5" />
		<path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.9c1.9.7 3 2.4 3 5.1" />
	</IconLayoutComponent>
);
export const TaskIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<rect x="4" y="4" width="16" height="16" rx="3" />
		<path d="m8.5 12 2.5 2.5 4.5-5" />
	</IconLayoutComponent>
);
export const TicketIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10" />
	</IconLayoutComponent>
);
export const SettingsIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M4 7h9M19 7h1M4 17h3M13 17h7" />
		<circle cx="16" cy="7" r="2.5" />
		<circle cx="10" cy="17" r="2.5" />
	</IconLayoutComponent>
);
export const MenuIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M4 7h16M4 12h16M4 17h16" />
	</IconLayoutComponent>
);
export const CloseIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M6 6l12 12M18 6 6 18" />
	</IconLayoutComponent>
);
export const SunIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<circle cx="12" cy="12" r="4" />
		<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
	</IconLayoutComponent>
);
export const MoonIcon = (props: IIconProps) => (
	<IconLayoutComponent {...props}>
		<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
	</IconLayoutComponent>
);
