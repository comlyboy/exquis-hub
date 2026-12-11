import { type IResume } from '@/data/eoh';
import { formatTimeline } from '@/lib/format';

/** A resume laid out to read: summary, skills, then each job with its points, then education. */
export function ResumeViewComponent({ resume }: { resume: IResume }) {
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
				<section aria-label="Experience" className="flex flex-col gap-4">
					<h3 className="text-sm text-mute">Experience</h3>
					{resume.experiences.map((experience) => (
						<article key={`${experience.title}-${experience.from}`}>
							<h4 className="font-medium">
								{experience.title}
								{experience.company && (
									<span className="font-light text-mute">
										{' '}
										at {experience.company}
									</span>
								)}
							</h4>
							<p className="mb-1.5 text-sm text-mute">
								{formatTimeline(experience.from, experience.to)}
							</p>
							{experience.bullets.length > 0 && (
								<ul className="flex list-disc flex-col gap-1 pl-5 text-[15px]">
									{experience.bullets.map((bullet) => (
										<li key={bullet}>{bullet}</li>
									))}
								</ul>
							)}
						</article>
					))}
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
