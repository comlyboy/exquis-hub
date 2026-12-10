import { businessKey, parseBusinessId, roleItemId } from './business-key.js';

describe('businessKey', () => {
	it('builds the list pointer of a type in one business', () => {
		expect(businessKey('user', 'acme')).toBe('user:::acme');
		expect(businessKey('role', 'acme')).toBe('role:::acme');
	});

	it('gives a different pointer to each business, so one never lists another', () => {
		expect(businessKey('user', 'acme')).not.toBe(businessKey('user', 'globex'));
	});

	it('gives a different pointer to each type, so each type has its own partition', () => {
		expect(businessKey('user', 'acme')).not.toBe(businessKey('role', 'acme'));
	});
});

describe('parseBusinessId', () => {
	it('reads the business id back out of a pointer', () => {
		expect(parseBusinessId(businessKey('user', 'acme'))).toBe('acme');
	});

	it('keeps an id that itself holds hyphens or digits whole', () => {
		expect(parseBusinessId('user:::2026-abc-123')).toBe('2026-abc-123');
	});
});

describe('roleItemId', () => {
	it('scopes a role slug to its business', () => {
		expect(roleItemId('hr', 'acme')).toBe('hr:::acme');
		expect(roleItemId('hr', 'acme')).not.toBe(roleItemId('hr', 'globex'));
	});
});
