import { v4 as uuidv4, v7 as uuidv7 } from 'uuid';

/** An ISO 8601 date string for the given date, or for now. */
export function generateISODate(date?: string | number | Date) {
	return date ? new Date(date).toISOString() : new Date().toISOString();
}

/**
 * A random code. Defaults to 6 digits, used for verification and reset codes.
 * `alphanumeric` alternates letters and digits.
 */
export function generateRandomId({
	length = 6,
	variant = 'numeric',
}: {
	length?: number;
	variant?: 'alphabet' | 'numeric' | 'alphanumeric';
} = {}) {
	let randomId = '';
	const numbers = '0123456789';
	const letters = 'abcdefghijklmnopqrstuvwxyz';
	let useLetter = true;
	while (randomId.length < length) {
		if (variant === 'alphabet') {
			randomId += letters[Math.floor(Math.random() * letters.length)];
		} else if (variant === 'numeric') {
			randomId += numbers[Math.floor(Math.random() * numbers.length)];
		} else {
			randomId += useLetter
				? letters[Math.floor(Math.random() * letters.length)]
				: numbers[Math.floor(Math.random() * numbers.length)];
			useLetter = !useLetter;
		}
	}
	return randomId;
}

/** A UUID: version 7 (time ordered) by default, or version 4. */
export function generateCustomUUID({
	asUpperCase = false,
	symbol,
	version = 7,
}: {
	asUpperCase?: boolean;
	symbol?: string;
	version?: 4 | 7;
} = {}): string {
	let uuid = version === 4 ? uuidv4() : uuidv7();
	uuid = symbol && symbol.trim() ? uuid.replace(/-/g, symbol) : uuid;
	return asUpperCase ? uuid.toUpperCase() : uuid;
}

/** A date and time as digits, such as `2026121015204861`: sortable, and safe inside an id. */
export function generateDateInNumber({
	date,
	withSeparation,
}: {
	date?: string | number | Date;
	withSeparation?: boolean;
} = {}): string {
	const isoDate = generateISODate(date);
	const [day, time = ''] = isoDate.split('T');
	const [year = '', month = '', dayOfMonth = ''] = day!.split('-');
	const [hour = '', minute = '', secondsPart = ''] = time.split(':');
	const seconds = secondsPart.slice(0, 2);
	const milliseconds = (time.split('.')[1] ?? '').slice(0, 3);
	return `${year}${month}${dayOfMonth}${hour}${withSeparation ? '-' : ''}${minute}${seconds}${milliseconds}`;
}
