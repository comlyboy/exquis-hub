/** Turns a list of names into select options. */
export function toOptions(values: readonly string[]) {
	return values.map((value) => ({ value, label: value }));
}
