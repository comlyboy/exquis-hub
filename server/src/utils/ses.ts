import {
	SendEmailCommand,
	SESClient,
	type SESClientConfig,
} from '@aws-sdk/client-ses';

/** Sends email from one verified SES address. */
export function initSesClientWrapper({
	sourceEmail,
	config,
}: {
	sourceEmail: string;
	config?: SESClientConfig;
}) {
	const sesInstance = new SESClient(config ?? {});

	return {
		sendEmail: async ({
			subject,
			receivers,
			message,
		}: {
			subject: string;
			message: {
				content: string;
				type?: 'html' | 'text';
				charset?: 'UTF-8' | 'ISO-8859-1' | 'ISO-8859-2' | 'ISO-8859-5';
			};
			receivers: string[];
		}) => {
			const type = message.type || 'html';
			const charset = message.charset || 'UTF-8';
			return await sesInstance.send(
				new SendEmailCommand({
					Message: {
						Subject: { Charset: 'UTF-8', Data: subject },
						Body: {
							Text:
								type === 'text'
									? { Data: message.content, Charset: charset }
									: undefined,
							Html:
								type === 'html'
									? { Data: message.content, Charset: charset }
									: undefined,
						},
					},
					Source: sourceEmail,
					Destination: { ToAddresses: receivers },
				}),
			);
		},
	};
}
