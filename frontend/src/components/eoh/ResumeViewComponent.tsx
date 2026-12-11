import { useState } from 'react';

import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ExpandableCardComponent } from '@/components/ui/ExpandableCardComponent';
import { type IResume } from '@/data/eoh';
import { formatTimeline } from '@/lib/format';

/** A resume laid out to read: summary, skills, then each job with its points, then education. */
export function ResumeViewComponent({ resume }: { resume: IResume }) {
	const experienceKey = (experience: IResume['experiences'][number]) =>
		`${experience.title}-${experience.from}`;
	/** The current job (the one with no end) starts open, since it is what most readers want. */
	const [openKeys, setOpenKeys] = useState<Set<string>>(
		() =>
			new Set(
				resume.experiences
					.filter((experience) => !experience.to)
					.map(experienceKey),
			),
	);
	const allKeys = resume.experiences.map(experienceKey);
	const areAllOpen = allKeys.every((key) => openKeys.has(key));
	const toggle = (key: string) =>
		setOpenKeys((current) => {
			const next = new Set(current);
			if (!next.delete(key)) next.add(key);
			return next;
		});

	return (
		<div className="flex flex-col gap-5">
			{resume.headline && <p className="text-mute">{resume.headline}</p>}
			{resume.summary && <p className="leading-relaxed">{resume.summary}</p>}
			{resume.skills.length > 0 && (
				<section aria-label="Skills">
					<h3 className="mb-2 text-sm text-mute">Skills</h3>
					<ul className="flex flex-wrap gap-1.5">
						{resume.skills.map((skill) => (
							<li
								key={skill}
								className="rounded-full border border-rule px-3 py-1 text-sm"
							>
								{skill}
							</li>
						))}
					</ul>
				</section>
			)}
			{resume.experiences.length > 0 && (
				<section aria-label="Experience" className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-3">
						<h3 className="text-sm text-mute">Experience</h3>
						{resume.experiences.length > 1 && (
							<ButtonComponent
								variant="link"
								onClick={() =>
									setOpenKeys(areAllOpen ? new Set() : new Set(allKeys))
								}
							>
								{areAllOpen ? 'Collapse all' : 'Expand all'}
							</ButtonComponent>
						)}
					</div>
					{resume.experiences.map((experience) => {
						const key = experienceKey(experience);
						return (
							<ExpandableCardComponent
								key={key}
								isOpen={openKeys.has(key)}
								onToggle={() => toggle(key)}
								title={
									<>
										{experience.title}
										{experience.company && (
											<span className="font-light text-mute">
												{' '}
												at {experience.company}
											</span>
										)}
									</>
								}
								subtitle={`${formatTimeline(experience.from, experience.to)} · ${experience.bullets.length} ${experience.bullets.length === 1 ? 'point' : 'points'}`}
							>
								{experience.bullets.length > 0 ? (
									<ul className="flex list-disc flex-col gap-1 pl-5 text-[15px]">
										{experience.bullets.map((bullet) => (
											<li key={bullet}>{bullet}</li>
										))}
									</ul>
								) : (
									<p className="text-sm text-mute">No points added.</p>
								)}
							</ExpandableCardComponent>
						);
					})}
				</section>
			)}
			{resume.education.length > 0 && (
				<section aria-label="Education" className="flex flex-col gap-2">
					<h3 className="text-sm text-mute">Education</h3>
					{resume.education.map((item) => (
						<p key={`${item.qualification}-${item.year}`}>
							<span className="font-medium">{item.qualification}</span>
							<span className="text-mute">
								{item.institution && `, ${item.institution}`}
								{item.year && ` (${item.year})`}
							</span>
						</p>
					))}
				</section>
			)}
		</div>
	);
}
