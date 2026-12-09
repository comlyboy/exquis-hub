import { type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';

import { PostArtComponent } from '@/components/home/PostArtComponent';
import { MarkdownComponent } from '@/components/knowledge/MarkdownComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { type ArtName } from '@/data/home';

interface IReadingPageLayoutComponentProps {
	title: string;
	/** Who wrote it and when, under the title. */
	byline: string;
	art: ArtName;
	body: string;
	/** What the side panel is called, such as "More posts". */
	moreTitle: string;
	more: { to: string; title: string; detail: string }[];
	children?: ReactNode;
}

/** A post or a guideline as a page of its own: a banner, the text, and other items to read next. */
export function ReadingPageLayoutComponent({
	title,
	byline,
	art,
	body,
	moreTitle,
	more,
}: IReadingPageLayoutComponentProps) {
	const navigate = useNavigate();

	return (
		<>
			<PageHeaderComponent title={title}>
				<ButtonComponent onClick={() => navigate('/')}>Back</ButtonComponent>
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<div
						role="img"
						aria-label={title}
						className="relative h-56 overflow-hidden rounded-[32px] border border-rule"
					>
						<PostArtComponent art={art} />
					</div>
					<CardLayoutComponent>
						<p className="text-sm text-mute">{byline}</p>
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
