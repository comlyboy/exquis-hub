import { Link, useParams } from 'react-router';

import { ReadingPageLayoutComponent } from '@/components/home/ReadingPageLayoutComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyGuidelines } from '@/data/home';

/** One company guideline, on its own page, at `/guidelines/<id>`. */
export function GuidelinePageComponent() {
	const { guidelineId } = useParams();
	const guideline = dummyGuidelines.find((item) => item.id === guidelineId);

	if (!guideline) {
		return (
			<>
				<PageHeaderComponent title="Guideline not found" />
				<CardLayoutComponent>
					<p className="text-mute">This guideline does not exist.</p>
					<Link to="/" className="text-link hover:underline">
						Back to Home
					</Link>
				</CardLayoutComponent>
			</>
		);
	}

	return (
		<ReadingPageLayoutComponent
			title={guideline.title}
			backTo="/"
			byline={`Guideline from ${guideline.owner}`}
			art={guideline.art}
			body={guideline.body}
			moreTitle="More guidelines"
			more={dummyGuidelines
				.filter((item) => item.id !== guideline.id)
				.map((item) => ({
					to: `/guidelines/${item.id}`,
					title: item.title,
					detail: item.owner,
				}))}
		/>
	);
}
