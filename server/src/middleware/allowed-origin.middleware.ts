import { type NextFunction, type Request, type Response } from 'express';

import { isDeployed } from '../configuration/index.js';

/** `hub.exquisappfactory.com` and any subdomain of the business domain, over HTTPS only. */
const companyOriginPattern = /^https:\/\/([a-z0-9-]+\.)*exquisappfactory\.com$/;

/** A developer's own machine. Never accepted once deployed. */
const localOriginPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function isAllowedOrigin(origin: string): boolean {
	return (
		companyOriginPattern.test(origin) ||
		(!isDeployed && localOriginPattern.test(origin))
	);
}

/**
 * Turns away a request from a web page on any other site. CORS alone only stops that site reading the
 * response; the request would still run. A request with no `Origin` is not from a browser page and passes.
 */
export function allowedOriginMiddleware(
	request: Request,
	response: Response,
	next: NextFunction,
) {
	const origin = request.header('origin');
	if (origin && !isAllowedOrigin(origin)) {
		response.status(403).json({ statusCode: 403, message: 'Forbidden' });
		return;
	}
	next();
}
