import { button, codeBlock, paragraph } from './partial/blocks.js';

/** The code that confirms an owner's email when they register. */
export const VerifyEmailMailTemplate = [
	paragraph(
		'Hi {{ user.firstName }}, you are one step from setting up your business on Exquis Hub. Enter this code to confirm your email.',
	),
	codeBlock('code', 'This code works for 15 minutes.'),
	button('Enter the code'),
].join('\n');
