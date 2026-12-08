import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { BrandWordmarkComponent } from '@/components/ui/BrandWordmarkComponent';
import { branding } from '@/config/branding';

interface IAuthLayoutComponentProps {
	eyebrow: string;
	title: string;
	subtitle: string;
	children: ReactNode;
}

/** Signed-out pages: a brand panel on desktop beside the form. */
export function AuthLayoutComponent({
	eyebrow,
	title,
	subtitle,
	children,
}: IAuthLayoutComponentProps) {
	return (
		<div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
			<aside
				aria-hidden="true"
				className="relative hidden overflow-hidden bg-brand p-14 text-on-brand lg:flex lg:flex-col lg:justify-center"
			>
				<div className="absolute -top-24 -right-24 size-96 rounded-full bg-on-brand/10" />
				<div className="absolute -bottom-32 left-10 size-80 rounded-full bg-on-brand/10" />
				<div className="relative max-w-lg">
					<p className="font-code text-xs tracking-[0.06em] uppercase opacity-80">
						{branding.companyName}
					</p>
					<p className="mt-4 text-[clamp(40px,4.2vw,60px)] leading-none font-bold tracking-[-0.05em] text-balance">
						One place for people, work and support.
					</p>
				</div>
			</aside>

			<main className="flex flex-col px-[clamp(20px,5vw,72px)] py-8">
				<Link to="/" className="self-start no-underline">
					<BrandWordmarkComponent />
				</Link>
				<div className="mx-auto my-auto w-full max-w-md py-12">
					<p className="font-code text-xs tracking-[0.06em] text-mute uppercase">
						{eyebrow}
					</p>
					<h1 className="mt-2 text-[clamp(36px,5vw,52px)] leading-none font-bold tracking-[-0.05em]">
						{title}
					</h1>
					<p className="mt-3 mb-8 text-lg text-mute">{subtitle}</p>
					{children}
				</div>
			</main>
		</div>
	);
}
