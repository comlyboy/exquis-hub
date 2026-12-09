import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { UpskillHeaderComponent } from '@/components/upskill/UpskillHeaderComponent';

const steps = [
	'Set up your profile: photo, name, job title and department.',
	'Take the five-step skill interview.',
	'Review the suggested plan and change anything you like.',
	'Send it to your manager, who approves it or sends it back with comments.',
	'Work through it and check in regularly.',
];

const stages = [
	['Draft', 'Created and still being shaped by you.'],
	['Waiting for approval', 'Sent to your manager.'],
	['Sent back', 'Your manager asked for changes. Update it and send it again.'],
	['Active', 'Approved and in progress. You can have one at a time.'],
	['History', 'Finished or replaced plans, kept to look back on.'],
];

const questions = [
	[
		'Who approves my plan?',
		'Your reporting manager, set by an Admin. If none is shown on your profile, ask an Admin to set one.',
	],
	[
		'Can I change my plan after it is approved?',
		'Take a new skill interview and submit the new plan. When approved it replaces the current one, which moves to your history.',
	],
	[
		'What about courses from HR?',
		'They appear in My assignments with a deadline. Post updates as often as you like; a course closes only when you mark it complete.',
	],
	['I need a different role.', 'Only Admins can change roles.'],
];

export function UpskillHelpPageComponent() {
	return (
		<>
			<UpskillHeaderComponent title="Help" />
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">How it works</h2>
					<ol className="list-decimal space-y-2 pl-5">
						{steps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
					<h2 className="text-2xl font-light">Plan stages</h2>
					<dl className="space-y-2">
						{stages.map(([stage, meaning]) => (
							<div key={stage}>
								<dt className="font-medium">{stage}</dt>
								<dd className="text-mute">{meaning}</dd>
							</div>
						))}
					</dl>
				</CardLayoutComponent>
				<CardLayoutComponent>
					<h2 className="text-2xl font-light">Common questions</h2>
					<dl className="space-y-4">
						{questions.map(([question, answer]) => (
							<div key={question}>
								<dt className="font-medium">{question}</dt>
								<dd className="text-mute">{answer}</dd>
							</div>
						))}
					</dl>
				</CardLayoutComponent>
			</div>
		</>
	);
}
