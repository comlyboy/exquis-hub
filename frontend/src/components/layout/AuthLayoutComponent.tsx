import { type ReactNode } from 'react';

import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';

interface IAuthLayoutComponentProps {
	title: string;
	subtitle: string;
	children: ReactNode;
}

const thisWeek = [
	{
		title: 'Writing clearly at work',
		detail: 'New course, 5 lessons',
		when: '40 min',
	},
	{
		title: 'Say hello to Ngozi',
		detail: 'New on the Design team',
		when: 'Today',
	},
	{ title: 'Town hall', detail: 'Main room and online', when: 'Fri 11:00' },
];

/** Signed-out pages: the form beside a charcoal panel. */
export function AuthLayoutComponent({
	title,
	subtitle,
	children,
}: IAuthLayoutComponentProps) {
	return (
		<div className="grid min-h-dvh bg-panel lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
			<main className="flex flex-col px-[clamp(20px,4vw,48px)] py-8">
				<BrandWordmarkComponent />
				<div className="mx-auto my-auto w-full max-w-[400px] py-12">
					<h1 className="text-[38px] leading-tight font-semibold">{title}</h1>
					<p className="mt-1 mb-6 text-[17px] text-mute">{subtitle}</p>
					{children}
				</div>
				<p className="text-sm text-mute">
					No sign-up. Your invite comes from People Operations.
				</p>
			</main>
			<aside className="hidden flex-col justify-center gap-7 bg-contrast px-12 py-14 text-on-contrast lg:flex">
				<h2 className="text-[40px] leading-[1.15] font-semibold">
					Learn something, help someone, get things done.
				</h2>
				<ul>
					{thisWeek.map((item) => (
						<li
							key={item.title}
							className="flex items-center gap-4 border-b border-on-contrast/15 bg-contrast-soft px-5 py-4"
						>
							<span className="flex flex-1 flex-col">
								<b className="font-semibold">{item.title}</b>
								<span className="text-[13px] opacity-75">{item.detail}</span>
							</span>
							<span className="text-[13px] opacity-75">{item.when}</span>
						</li>
					))}
				</ul>
			</aside>
		</div>
	);
}
