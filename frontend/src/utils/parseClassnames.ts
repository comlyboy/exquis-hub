import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Builds a class name from strings, arrays and `{ className: condition }` objects, and lets a later Tailwind class win
 * over an earlier one that sets the same thing (so a `className` prop can override a component's default).
 */
export function parseClassnames(...classes: ClassValue[]) {
	return twMerge(clsx(classes));
}
