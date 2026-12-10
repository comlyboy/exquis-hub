import { businessKey } from './business-key.js';

describe('businessKey', () => {
	it('builds the list pointer of a type in this business', () => {
		expect(businessKey('user')).toBe('user:::exquis');
		expect(businessKey('role')).toBe('role:::exquis');
	});

	it('takes the business from the caller when it is not this deployment', () => {
		expect(businessKey('user', 'acme')).toBe('user:::acme');
	});

	it('gives a different pointer to each type, so each type has its own partition', () => {
		expect(businessKey('user')).not.toBe(businessKey('role'));
	});
});
