import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

/** One month, Monday first, with the days from `from` to `to` joined in an accent band. */
export function LeaveCalendarComponent({
	from,
	to,
}: {
	from: string;
	to: string;
}) {
	const first = new Date(`${from}T00:00:00`);
	const year = first.getFullYear();
	const month = first.getMonth();
	const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;
	const dayCount = new Date(year, month + 1, 0).getDate();
	const monthPrefix = from.slice(0, 7);
	// 2026-01-05 is a Monday, so these are the weekday names in order, in the reader's locale.
	const weekdays = Array.from({ length: 7 }, (_, index) =>
		new Date(2026, 0, 5 + index).toLocaleDateString(undefined, {
			weekday: 'short',
		}),
	);

	return (
		<div>
			<h2 className="mb-4 text-[26px] font-light">
				{first.toLocaleDateString(undefined, {
					month: 'long',
					year: 'numeric',
				})}
			</h2>
			<div className="grid grid-cols-7 gap-y-2 text-center">
				{weekdays.map((weekday) => (
					<span key={weekday} className="text-[13px] text-mute">
						{weekday}
					</span>
				))}
				{Array.from({ length: leadingBlanks }, (_, index) => (
					<span key={`blank-${index}`} />
				))}
				{Array.from({ length: dayCount }, (_, index) => {
					const day = index + 1;
					const isoDate = `${monthPrefix}-${String(day).padStart(2, '0')}`;
					const isOnLeave = isoDate >= from && isoDate <= to;
					const column = (leadingBlanks + index) % 7;
					return (
						<span
							key={day}
							data-on-leave={isOnLeave || undefined}
							className={parseClassnames(
								'flex h-11 items-center justify-center',
								{
									'bg-accent text-on-accent': isOnLeave,
									'rounded-l-full':
										isOnLeave && (isoDate === from || column === 0),
									'rounded-r-full':
										isOnLeave && (isoDate === to || column === 6),
									'text-mute': !isOnLeave && column > 4,
								},
							)}
						>
							{day}
						</span>
					);
				})}
			</div>
		</div>
	);
}
