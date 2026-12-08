/** True when any of the values contains what was typed. */
export function matchesSearch(searchTerm: string, ...values: string[]) {
	const term = searchTerm.trim().toLowerCase();
	return !term || values.some((value) => value.toLowerCase().includes(term));
}
