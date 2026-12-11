import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { ArtworkComponent } from '@/components/home/ArtworkComponent';
import { MarkdownComponent } from '@/components/knowledge/MarkdownComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { type ArtName } from '@/data/home';

interface IReadingPageLayoutComponentProps {
	title: string;
	/** Where Back goes. */
	backTo: string;
	/** A small label above the text, such as the news category. */
	kicker?: string;
	/** Who wrote it and when, under the title. */
	byline: string;
	art: ArtName;
	body: string;
	/** What the side panel is called, such as "More posts". */
	moreTitle: string;
	more: { to: string; title: string; detail: string }[];
	children?: ReactNode;
}

/** A news story or a guideline as a page of its own: a banner, the text, and other items to read next. */
export function ReadingPageLayoutComponent({
	title,
	backTo,
	kicker,
	byline,
	art,
	body,
	moreTitle,
	more,
}: IReadingPageLayoutComponentProps) {
	return (
		<>
			<PageHeaderComponent title={title}>
				<ButtonLinkComponent to={backTo}>Back</ButtonLinkComponent>
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<div
						role="img"
						aria-label={title}
						className="relative h-56 overflow-hidden rounded-[20px] border border-rule"
					>
						<ArtworkComponent art={art} />
					</div>
					<CardLayoutComponent>
						<p className="text-sm text-mute">
							{kicker && (
								<span className="mr-2 rounded-full border border-rule px-3 py-0.5 text-[12px] tracking-wide text-ink uppercase">
									{kicker}
								</span>
							)}
							{byline}
						</p>
						<MarkdownComponent>{body}</MarkdownComponent>
					</CardLayoutComponent>
				</div>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">{moreTitle}</h2>
					<ul className="flex flex-col divide-y divide-rule">
						{more.map((item) => (
							<li key={item.to}>
								<Link
									to={item.to}
									className="flex flex-col py-3 hover:text-link"
								>
									<span className="text-[17px]">{item.title}</span>
									<span className="text-[13px] text-mute">{item.detail}</span>
								</Link>
							</li>
						))}
					</ul>
				</CardLayoutComponent>
			</div>
		</>
	);
}
