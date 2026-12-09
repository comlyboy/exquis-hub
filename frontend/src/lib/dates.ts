/** Dates are stored as `YYYY-MM-DD` in the person's own timezone. */
export function toIsoDate(date: Date) {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso() {
	return toIsoDate(new Date());
}

export function addDays(isoDate: string, days: number) {
	const date = new Date(`${isoDate}T00:00:00`);
	date.setDate(date.getDate() + days);
	return toIsoDate(date);
}

/** A date relative to today, so sample data never goes stale. */
export function daysFromNow(days: number) {
	return addDays(todayIso(), days);
}

/** A moment relative to now, as an ISO timestamp, so sample data never goes stale. */
export function hoursFromNow(hours: number) {
	return new Date(Date.now() + hours * 3_600_000).toISOString();
}
