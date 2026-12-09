import { type Request } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

import { getIpAddress } from '@incloodsolutions/node-toolkit/utility';

import { isRateLimitDisabled } from '../configuration/index.js';

/**
 * express-rate-limit rather than @nestjs/throttler, whose CommonJS output crashed at Lambda cold start
 * against Nest 12's ESM-only packages (seen in Workinance). The store is per container, so this is a
 * brake on one warm Lambda, not a global quota.
 */
export const defaultRateLimiter = rateLimit({
	windowMs: 60_000,
	limit: 80,
	skip: () => isRateLimitDisabled,
	standardHeaders: true,
	legacyHeaders: false,
	keyGenerator: (request: Request) => ipKeyGenerator(getIpAddress(request)),
	handler: (_request, response) => {
		response
			.status(429)
			.json({ statusCode: 429, message: 'Too many network requests!' });
	},
});

export const seconds = (count: number) => count * 1000;
export const minutes = (count: number) => count * 60_000;
