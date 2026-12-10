import { isIP } from 'node:net';

import { type Request } from 'express';

/** The caller's IP address: the socket first, then `req.ip`, then the first `x-forwarded-for` entry. */
export function getIpAddress(req: Request) {
	const remoteAddress = req?.socket?.remoteAddress;
	const ipAddress = req?.ip;
	const forwardedFor = req?.headers['x-forwarded-for'];

	if (
		remoteAddress &&
		typeof remoteAddress === 'string' &&
		isIP(remoteAddress)
	) {
		return remoteAddress;
	}
	if (ipAddress && typeof ipAddress === 'string' && isIP(ipAddress)) {
		return ipAddress;
	}
	if (forwardedFor && typeof forwardedFor === 'string') {
		const firstAddress = forwardedFor.split(',')[0]?.trim() ?? '';
		if (isIP(firstAddress)) return firstAddress;
	}
	return '';
}
