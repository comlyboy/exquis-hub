// Permissions and default roles live in their own import-free files, which the frontend also uses.
export * from './permissions.js';
export * from './roles.js';

/** The path segment in front of every versioned route. */
export const apiPathPrefix = 'v1';

export enum ResponseMessageEnum {
	INTERNAL_SERVER_ERROR = 'Error occured in the server!',
	ROLE_MISMACHED = 'You do not have the permission(s) to perform this action(s)!',
	WRONG_PASSWORD = 'Invalid login credentials!',
	LOGIN_SESSION_EXPIRED = 'Your login session has expired. Please log in again!',
	UNAUTHENTICATED = 'You are not authenticated. Kindly login!',
	NO_USER_EXIST = "Can't verify user account existence!",
	INVALID_TOKEN = 'Invalid code!',
	ACCOUNT_DEACTIVATED = 'Your account has been deactivated! Kindly contact an administrator.',
}

export enum EntityNameEnum {
	ROLE = 'role',
	USER = 'user',
}

export enum DatabaseGsiNameEnum {
	// All items of one entity type, oldest first. Every list of users or roles reads this index; the table is never scanned.
	GET_BY_ENTITY_NAME_CREATED_DATE_GSI = 'entityName_createdAtDate_gsi',
	// A user by their lowercased email. Only user items carry `email`, so the index stays small.
	GET_USER_BY_EMAIL_GSI = 'userByEmail_gsi',
}

/** Only company addresses can hold an account. */
export const companyEmailDomain = '@exquisappfactory.com';

/** At least 10 characters with a letter and a number. Applied wherever a person sets a password. */
export const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{10,}$/;
export const passwordRuleMessage =
	'Use at least 10 characters, with a letter and a number.';
