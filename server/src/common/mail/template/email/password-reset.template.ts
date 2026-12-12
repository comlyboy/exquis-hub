import { button, codeBlock, paragraph } from './partial/blocks.js';

/** The code that lets someone choose a new password. */
export const PasswordResetMailTemplate = [
	paragraph(
		'Hi {{ user.firstName }}, we got a request to reset the password on your Exquis Hub account. Enter this code to choose a new one.',
	),
	codeBlock('code', 'This code works for 15 minutes.'),
	button('Choose a new password'),
].join('\n');
