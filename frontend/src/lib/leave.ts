import { type ILeaveRequest } from '@/data/hr';

/** Calendar days from the first to the last, counting both. */
export function dayCount(from: string, to: string) {
	return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
}

/** True when the two stretches of days share at least one day. */
export function overlaps(
	first: { from: string; to: string },
	second: { from: string; to: string },
) {
	return first.from <= second.to && second.from <= first.to;
}

/** Today as a stored date, in the reader's own time zone. */
export function todayIso() {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export interface ILeaveBalance {
	type: string;
	allowance: number;
	/** Approved days in the year. */
	used: number;
	/** Days asked for and still waiting for an answer. */
	pending: number;
}

/** One person's leave against the allowance for each type, for the year of `year`. */
export function balancesFor(
	requests: ILeaveRequest[],
	employee: string,
	allowances: Record<string, number>,
	year: number,
): ILeaveBalance[] {
	const mine = requests.filter(
		(request) =>
			request.employee === employee && request.from.startsWith(`${year}-`),
	);
	const daysOf = (type: string, status: ILeaveRequest['status']) =>
		mine
			.filter((request) => request.type === type && request.status === status)
			.reduce(
				(total, request) => total + dayCount(request.from, request.to),
				0,
			);
	return Object.entries(allowances).map(([type, allowance]) => ({
		type,
		allowance,
		used: daysOf(type, 'Approved'),
		pending: daysOf(type, 'Pending'),
	}));
}

/** The next approved leave that has not finished, soonest first. */
export function nextLeave(
	requests: ILeaveRequest[],
	employee: string,
	today: string,
) {
	return requests
		.filter(
			(request) =>
				request.employee === employee &&
				request.status === 'Approved' &&
				request.to >= today,
		)
		.sort((a, b) => a.from.localeCompare(b.from))[0];
}
