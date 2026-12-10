import { compare, genSalt, hash } from 'bcryptjs';

import { CustomException } from './custom-exception.js';

/** Hashes a password or code with a fresh salt. */
export async function hashWithBcrypt(
	data: string,
	saltRounds?: number,
): Promise<string> {
	if (!data) {
		throw new CustomException('Cannot hash a null/undefined data!');
	}
	const salt = await genSalt(saltRounds);
	return await hash(data, salt);
}

/** True when the plain value matches the hash. False, not an error, when either is empty. */
export async function validateHashWithBcrypt(
	plainData: string,
	hashedData: string,
) {
	if (!plainData || !hashedData) return false;
	return await compare(plainData, hashedData);
}
