export interface ICourse {
	id: string;
	title: string;
	type: 'Required' | 'Skills' | 'Technical';
	length: string;
	dueDate?: string;
	lessons: string[];
	completedLessons: number[];
}

export interface IQuiz {
	question: string;
	options: string[];
	correctOption: number;
}

const numbered = (count: number) =>
	Array.from({ length: count }, (_, index) => `Lesson ${index + 1}`);

export const dummyCourses: ICourse[] = [
	{
		id: 'security-basics',
		title: 'Security basics for everyone',
		type: 'Required',
		length: '48 min',
		dueDate: '2026-12-11',
		lessons: [
			'Why security matters',
			'Strong passwords',
			'Locking your devices',
			'Handling company data',
			'Spotting phishing',
			'Reporting an incident',
		],
		completedLessons: [0, 1, 2, 3],
	},
	{
		id: 'code-of-conduct',
		title: 'Code of conduct',
		type: 'Required',
		length: '20 min',
		lessons: numbered(3),
		completedLessons: [0, 1, 2],
	},
	{
		id: 'useful-feedback',
		title: 'Giving useful feedback',
		type: 'Skills',
		length: '30 min',
		lessons: numbered(4),
		completedLessons: [0],
	},
	{
		id: 'accessible-design',
		title: 'Accessible design',
		type: 'Technical',
		length: '2 hours',
		lessons: numbered(8),
		completedLessons: [0, 1, 2, 3],
	},
	{
		id: 'writing-clearly',
		title: 'Writing clearly at work',
		type: 'Skills',
		length: '40 min',
		lessons: numbered(5),
		completedLessons: [],
	},
	{
		id: 'aws-fundamentals',
		title: 'AWS fundamentals',
		type: 'Technical',
		length: '3 hours',
		lessons: numbered(12),
		completedLessons: [],
	},
];

/** Quizzes by course id and lesson number. */
export const dummyQuizzes: Record<string, Record<number, IQuiz>> = {
	'security-basics': {
		4: {
			question:
				'An email says your password expires in one hour. What do you do first?',
			options: [
				'Click the link and reset it quickly',
				'Report the email to IT without clicking',
				'Forward it to your team to ask',
			],
			correctOption: 1,
		},
	},
};
