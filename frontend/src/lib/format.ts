/** A stored date such as 2026-12-22, shown in the reader's own locale. */
export function formatDate(isoDate: string) {
	return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}
