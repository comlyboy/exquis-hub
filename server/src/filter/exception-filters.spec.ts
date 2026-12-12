import {
	BadRequestException,
	ForbiddenException,
	HttpException,
	InternalServerErrorException,
	NotFoundException,
	UnauthorizedException,
	type ArgumentsHost,
} from '@nestjs/common';

import { AllExceptionFilter } from './all-exception.filter.js';
import { HttpExceptionFilter } from './http-exception.filter.js';

/** A stand-in for Nest's host and Express's response that records what was sent. */
function fakeHost(headersSent = false) {
	const sent: { status?: number; body?: any } = {};
	const response = {
		headersSent,
		status(code: number) {
			sent.status = code;
			return this;
		},
		json(body: unknown) {
			sent.body = body;
			return this;
		},
	};
	const host = {
		switchToHttp: () => ({
			getRequest: () => ({ method: 'POST', url: '/v1/roles' }),
			getResponse: () => response,
		}),
	} as unknown as ArgumentsHost;
	return { host, sent };
}

describe('HttpExceptionFilter', () => {
	const filter = new HttpExceptionFilter();

	it('answers a deliberate error in the API error shape', () => {
		const { host, sent } = fakeHost();
		filter.catch(new NotFoundException('Role does not exist!'), host);
		expect(sent.status).toBe(404);
		expect(sent.body).toMatchObject({
			success: false,
			statusCode: 404,
			message: 'Role does not exist!',
			error: {
				statusCode: 404,
				message: 'Role does not exist!',
				method: 'POST',
				path: '/v1/roles',
			},
		});
		expect(typeof sent.body.error.timestamp).toBe('string');
	});

	it('keeps the list of validation messages', () => {
		const { host, sent } = fakeHost();
		filter.catch(
			new BadRequestException(['name must be longer', 'choose a permission']),
			host,
		);
		expect(sent.status).toBe(400);
		expect(sent.body.message).toEqual([
			'name must be longer',
			'choose a permission',
		]);
	});

	it('says a bare 401 means the session ended', () => {
		const { host, sent } = fakeHost();
		filter.catch(new UnauthorizedException(), host);
		expect(sent.status).toBe(401);
		expect(sent.body.message).toBe(
			'Your login session has expired. Please log in again!',
		);
	});

	it('keeps a specific 401 message as it is', () => {
		const { host, sent } = fakeHost();
		filter.catch(new UnauthorizedException('Invalid login credentials!'), host);
		expect(sent.body.message).toBe('Invalid login credentials!');
	});

	it('never describes a server error to the caller', () => {
		const { host, sent } = fakeHost();
		filter.catch(
			new InternalServerErrorException(
				'table exquis-hub-db-development missing',
			),
			host,
		);
		expect(sent.status).toBe(500);
		expect(sent.body.message).toBe('Internal server error!');
		expect(JSON.stringify(sent.body)).not.toContain('exquis-hub-db');
	});

	it('keeps a forbidden answer', () => {
		const { host, sent } = fakeHost();
		filter.catch(
			new ForbiddenException('Only an owner can create a business.'),
			host,
		);
		expect(sent.status).toBe(403);
	});

	it('sends nothing when the response has already started', () => {
		const { host, sent } = fakeHost(true);
		filter.catch(new NotFoundException(), host);
		expect(sent.status).toBeUndefined();
	});
});

describe('AllExceptionFilter', () => {
	const filter = new AllExceptionFilter();

	it('answers an unexpected error generically, without its cause', () => {
		const { host, sent } = fakeHost();
		filter.catch(
			new TypeError("Cannot read properties of undefined (reading 'x')"),
			host,
		);
		expect(sent.status).toBe(500);
		expect(sent.body.message).toBe('Internal server error!');
		expect(JSON.stringify(sent.body)).not.toContain('Cannot read');
	});

	it('copes with something that is not an error at all', () => {
		const { host, sent } = fakeHost();
		filter.catch('a plain string', host);
		expect(sent.status).toBe(500);
		filter.catch(undefined, fakeHost().host);
		filter.catch(null, fakeHost().host);
	});

	it('reads a bad token as the caller’s problem, not a crash', () => {
		for (const [message, expected] of [
			['invalid signature', 'Invalid token signature!'],
			['jwt malformed', 'Invalid verification token!'],
			['jwt expired', 'Token is expired!'],
		]) {
			const { host, sent } = fakeHost();
			filter.catch(new Error(message), host);
			expect(sent.status).toBe(422);
			expect(sent.body.message).toBe(expected);
		}
	});

	it('answers a body the parser refused with its own 4xx status', () => {
		const broken = Object.assign(new SyntaxError('Unexpected token }'), {
			status: 400,
			type: 'entity.parse.failed',
		});
		const { host, sent } = fakeHost();
		filter.catch(broken, host);
		expect(sent.status).toBe(400);
		expect(sent.body.message).toBe('The request could not be read.');

		const large = Object.assign(new Error('too large'), {
			status: 413,
			type: 'entity.too.large',
		});
		const second = fakeHost();
		filter.catch(large, second.host);
		expect(second.sent.status).toBe(413);
		expect(second.sent.body.message).toBe('The request is too large.');
	});

	it('still answers an HttpException correctly if asked about one', () => {
		const { host, sent } = fakeHost();
		filter.catch(new HttpException('Teapot', 418), host);
		expect(sent.status).toBe(418);
		expect(sent.body.message).toBe('Teapot');
	});

	it('sends nothing when the response has already started', () => {
		const { host, sent } = fakeHost(true);
		filter.catch(new Error('late'), host);
		expect(sent.status).toBeUndefined();
	});
});
