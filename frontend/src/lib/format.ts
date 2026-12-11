/** A stored date such as 2026-12-22, shown in the reader's own locale. */
export function formatDate(isoDate: string) {
	return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

/** A stored month such as 2026-03, shown as "Mar 2026". */
export function formatMonth(month: string) {
	return new Date(`${month}-01T00:00:00`).toLocaleDateString(undefined, {
		month: 'short',
		year: 'numeric',
	});
}

/** When something ran: "Mar 2021 to Dec 2023", or "to now" when it has not ended. */
export function formatTimeline(from: string, to: string) {
	if (!from) return to ? `Until ${formatMonth(to)}` : '';
	return `${formatMonth(from)} to ${to ? formatMonth(to) : 'now'}`;
}
