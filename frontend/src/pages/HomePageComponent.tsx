import { Link } from 'react-router';

import { moduleNavigation } from '@/components/layout/navigation';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { branding } from '@/config/branding';

export function HomePageComponent() {
	return (
		<>
			<PageHeaderComponent
				eyebrow={branding.companyName}
				title="Your workspace"
				description="Find a colleague, track your work or get help from IT."
			/>
			<ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{moduleNavigation.map(({ label, to, description, icon: Icon }) => (
					<li key={to}>
						<Link to={to} className="block h-full text-ink no-underline">
							<CardLayoutComponent className="h-full p-6 transition-colors hover:border-brand">
								<span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand">
									<Icon className="size-5" />
								</span>
								<h2 className="mt-4 text-lg font-bold">{label}</h2>
								<p className="text-mute">{description}</p>
							</CardLayoutComponent>
						</Link>
					</li>
				))}
			</ul>
		</>
	);
}
