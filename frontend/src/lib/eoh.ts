import { type IPersonFit, type IResume } from '@/data/eoh';
import { type ResumeValues } from '@/schemas/help-desk.schema';

export interface IMatchResult {
	/** 0 to 100. */
	score: number;
	verdict: 'Strong fit' | 'Good fit' | 'Partial fit' | 'Weak fit';
	matched: string[];
	missing: string[];
	advice: string[];
}

const stopWords = new Set(
	`a about above after all also an and any are as at be because been before being both but by can could did do does each for from had has have he her his how if in into is it its may more most must no not of on one only or other our out over own per she should so some such than that the their them then there these they this those through to too under up us use used using very was we were what when where which while who will with would you your able across including within work working experience role team years year strong good great new ability responsibilities requirements required preferred plus etc need needs run build skills looking join help make ensure support provide understanding knowledge`.split(
		/\s+/,
	),
);

/** Lower case, trailing plurals and endings trimmed, so "designing" and "designs" meet "design". */
function stem(word: string) {
	return word.replace(/(ing|ed|es|s)$/, '').replace(/(.)\1$/, '$1');
}

function wordsOf(text: string) {
	return (text.toLowerCase().match(/[a-z][a-z+#.]{1,}/g) ?? []).map((word) =>
		word.replace(/\.+$/, ''),
	);
}

/**
 * A plain keyword comparison: the share of the job's important words that the resume also uses.
 * Real analysis, which understands meaning and not only words, needs the server.
 */
export function analyseMatch(
	resume: string,
	description: string,
	/** Whose point of view the advice is written from: the resume's owner, or someone else reading it. */
	perspective: 'own' | 'other' = 'own',
): IMatchResult {
	const resumeStems = new Set(wordsOf(resume).map(stem));
	const counts = new Map<string, { word: string; count: number }>();
	for (const word of wordsOf(description)) {
		if (word.length < 3 || stopWords.has(word)) continue;
		const key = stem(word);
		const known = counts.get(key);
		counts.set(key, {
			word: known?.word ?? word,
			count: (known?.count ?? 0) + 1,
		});
	}
	const keywords = [...counts.entries()]
		.sort((a, b) => b[1].count - a[1].count)
		.slice(0, 30);
	const totalWeight = keywords.reduce((sum, [, { count }]) => sum + count, 0);
	const matchedEntries = keywords.filter(([key]) => resumeStems.has(key));
	const matchedWeight = matchedEntries.reduce(
		(sum, [, { count }]) => sum + count,
		0,
	);
	const score = totalWeight
		? Math.round((matchedWeight / totalWeight) * 100)
		: 0;
	const missing = keywords
		.filter(([key]) => !resumeStems.has(key))
		.map(([, { word }]) => word);
	const matched = matchedEntries.map(([, { word }]) => word);

	const isOwn = perspective === 'own';
	const advice: string[] = [];
	if (missing.length) {
		const topMissing = missing.slice(0, 3).join(', ');
		advice.push(
			isOwn
				? `If you have real experience with ${topMissing}, say so in your resume.`
				: `If they have real experience with ${topMissing}, it should be in the resume.`,
		);
	}
	if (resume.trim().split(/\s+/).length < 150)
		advice.push(
			isOwn
				? 'Your resume is short. Add detail on what you did and the results.'
				: 'The resume is short. It would help to add detail on what they did and the results.',
		);
	if (score >= 75)
		advice.push(
			isOwn
				? 'This is a strong match. Tailor your summary to the role and apply.'
				: 'This is a strong match. Worth talking to them about the role.',
		);
	else if (score < 35)
		advice.push(
			isOwn
				? "Few of the role's key words appear in your resume. Check this role is the right target."
				: "Few of the role's key words appear in the resume. This may not be the right role for them.",
		);

	return {
		score,
		verdict:
			score >= 75
				? 'Strong fit'
				: score >= 55
					? 'Good fit'
					: score >= 35
						? 'Partial fit'
						: 'Weak fit',
		matched,
		missing,
		advice,
	};
}

/** Checks each person's resume against the job, best fit first. People with no resume are left out. */
export function rankPeople(
	resumes: IResume[],
	emails: string[],
	description: string,
	viewerEmail: string,
): IPersonFit[] {
	return emails
		.map((email) => ({
			email,
			resume: resumes.find((item) => item.email === email),
		}))
		.filter(
			(entry): entry is { email: string; resume: IResume } =>
				entry.resume !== undefined,
		)
		.map(({ email, resume }) => ({
			email,
			...analyseMatch(
				resumeToText(resume),
				description,
				email === viewerEmail ? 'own' : 'other',
			),
		}))
		.sort((a, b) => b.score - a.score);
}

/** Everything a resume says as one block of text, for the keyword comparison and the word count. */
export function resumeToText(resume: IResume) {
	return [
		resume.headline,
		resume.summary,
		resume.skills.join(', '),
		...resume.experiences.flatMap((experience) => [
			experience.title,
			experience.company,
			...experience.bullets,
		]),
		...resume.education.flatMap((item) => [
			item.qualification,
			item.institution,
		]),
	]
		.filter(Boolean)
		.join('\n');
}

const splitLines = (text: string) =>
	text
		.split('\n')
		.map((line) => line.replace(/^[-*\u2022]\s*/, '').trim())
		.filter(Boolean);

/** A saved resume as the form shows it: lists become the text they are typed as. */
export function resumeToFormValues(
	email: string,
	resume?: IResume,
): ResumeValues {
	return {
		email,
		headline: resume?.headline ?? '',
		summary: resume?.summary ?? '',
		skills: resume?.skills.join(', ') ?? '',
		experiences: (resume?.experiences ?? []).map((experience) => ({
			...experience,
			bullets: experience.bullets.join('\n'),
		})),
		education: resume?.education ?? [],
	};
}

/** What the form holds, as the lists a resume is made of. */
export function formValuesToResume(
	values: ResumeValues,
): Pick<
	IResume,
	'email' | 'headline' | 'summary' | 'skills' | 'experiences' | 'education'
> {
	return {
		email: values.email,
		headline: values.headline,
		summary: values.summary,
		skills: values.skills
			.split(',')
			.map((skill) => skill.trim())
			.filter(Boolean),
		experiences: values.experiences.map((experience) => ({
			...experience,
			bullets: splitLines(experience.bullets),
		})),
		education: values.education,
	};
}
