import {
	createParamDecorator,
	ExecutionContext,
	HttpException,
	HttpStatus,
} from '@nestjs/common';

import { type Request, type Response } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

import { enableDebug } from '../configuration/index.js';
import { consoleLog } from '../utils/console-log.js';
import { getIpAddress } from '../utils/request.js';

export interface IRateLimitOptions {
	windowMs: number;
	limit: number;
	/**
	 * What identifies the caller for this limiter's counting. Defaults to `'ip'`.
	 *
	 * `'email'` keys on `req.body.email` instead (lowercased/trimmed, matching how the DTOs
	 * normalize it) -- for an endpoint that sends mail, this is what actually stops someone
	 * rotating IPs to repeatedly target the same victim's inbox; a per-IP limiter alone gives
	 * every new IP its own fresh budget against that same address.
	 */
	keyBy?: 'ip' | 'email' | 'user';
}

type RateLimiter = ReturnType<typeof rateLimit>;

function keyGeneratorFor(
	keyBy: 'ip' | 'email' | 'user',
): (req: Request) => string {
	if (keyBy === 'user') {
		return (req: Request) => {
			const userId = (req.user as { id?: unknown } | undefined)?.id;
			return typeof userId === 'string' && userId
				? userId
				: ipKeyGenerator(getIpAddress(req));
		};
	}
	if (keyBy === 'email') {
		return (req: Request) => {
			const email = (req.body as { email?: unknown } | undefined)?.email;
			return typeof email === 'string' && email.trim()
				? email.trim().toLowerCase()
				: ipKeyGenerator(getIpAddress(req));
		};
	}
	return (req: Request) => ipKeyGenerator(getIpAddress(req));
}

/**
 * One underlying express-rate-limit instance per `@RateLimit(options)` call site -- created
 * lazily on its first request and reused after, so the hit count persists across requests the
 * way a real rate limit needs to. Keyed by the `options` object's own identity: each call site's
 * object literal is a distinct reference even when two sites pass the same numbers, which is
 * exactly the isolation two different routes with the same limit need from each other.
 */
const limitersByOptions = new WeakMap<IRateLimitOptions, RateLimiter>();

function getOrCreateLimiter(options: IRateLimitOptions): RateLimiter {
	let limiter = limitersByOptions.get(options);
	if (!limiter) {
		limiter = rateLimit({
			windowMs: options.windowMs,
			limit: options.limit,
			standardHeaders: true,
			legacyHeaders: false,
			keyGenerator: keyGeneratorFor(options.keyBy ?? 'ip'),
			// Never writes to the response itself: this decorator throws its own HttpException
			// through Nest's normal exception-filter pipeline instead, so only one thing ever
			// responds for a blocked request.
			handler: () => {},
		});
		limitersByOptions.set(options, limiter);
	}
	return limiter;
}

/**
 * Runs an IP-keyed express-rate-limit instance for this request, the same way CurrentUser runs
 * for the current user: a plain parameter decorator, used as
 * `@RateLimit({ windowMs, limit }) _rateLimit: void`.
 *
 * The middleware express-rate-limit returns is itself `async` (even against the default
 * MemoryStore), so it must be awaited -- reading the callback's effect immediately, without
 * awaiting, would read as "blocked" for every request regardless of the real limit.
 *
 * Nest resolves every parameter decorator (awaiting it, since this one's factory is async)
 * before calling the controller method, so throwing here -- the same way CurrentUser throws
 * NotFoundException when there's no user -- stops the method from ever running.
 */
export const RateLimit = createParamDecorator(
	async (options: IRateLimitOptions, context: ExecutionContext) => {
		const limiter = getOrCreateLimiter(options);
		const httpContext = context.switchToHttp();
		const req = httpContext.getRequest<Request>();

		let isAllowed = false;
		await limiter(req, httpContext.getResponse<Response>(), () => {
			isAllowed = true;
		});

		if (enableDebug) {
			consoleLog({
				context: 'RateLimit',
				message: isAllowed ? 'Allowed' : 'Blocked -- over limit',
				data: {
					ip: getIpAddress(req),
					method: req.method,
					path: req.path,
					limit: options.limit,
					windowMs: options.windowMs,
				},
			});
		}

		if (!isAllowed) {
			throw new HttpException(
				'Too many requests. Please slow down.',
				HttpStatus.TOO_MANY_REQUESTS,
			);
		}
	},
);
