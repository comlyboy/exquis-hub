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

	const advice: string[] = [];
	if (missing.length)
		advice.push(
			`If you have real experience with ${missing.slice(0, 3).join(', ')}, say so in your resume.`,
		);
	if (resume.trim().split(/\s+/).length < 150)
		advice.push(
			'Your resume is short. Add detail on what you did and the results.',
		);
	if (score >= 75)
		advice.push(
			'This is a strong match. Tailor your summary to the role and apply.',
		);
	else if (score < 35)
		advice.push(
			"Few of the role's key words appear in your resume. Check this role is the right target.",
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
