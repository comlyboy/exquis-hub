import { Logger } from '@nestjs/common';

import { bootstrapApplication } from './app.js';
import { apiPathPrefix } from './constant/index.js';

async function bootstrap(): Promise<void> {
	const PORT = 3200;
	const application = await bootstrapApplication();
	await application.listen(PORT);
	Logger.debug(`Server running on http://localhost:${PORT}/${apiPathPrefix}`);
}
await bootstrap();
