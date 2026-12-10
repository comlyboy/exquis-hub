import { companyKey } from './company-key.js';

describe('companyKey', () => {
	it('builds the list pointer of a type in this company', () => {
		expect(companyKey('user')).toBe('user:::exquis');
		expect(companyKey('role')).toBe('role:::exquis');
	});

	it('takes the company from the caller when it is not this deployment', () => {
		expect(companyKey('user', 'acme')).toBe('user:::acme');
	});

	it('gives a different pointer to each type, so each type has its own partition', () => {
		expect(companyKey('user')).not.toBe(companyKey('role'));
	});
});
