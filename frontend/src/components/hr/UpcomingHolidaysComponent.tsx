import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { dummyHolidays } from '@/data/hr';
import { formatDate } from '@/lib/format';
import { todayIso } from '@/lib/leave';

/** The next few company holidays, with whose they are, since the team works in two countries. */
export function UpcomingHolidaysComponent() {
	const today = todayIso();
	const upcoming = dummyHolidays
		.filter((holiday) => holiday.date >= today)
		.slice(0, 4);

	return (
		<CardLayoutComponent className="gap-3 rounded-[28px] p-5">
			<h2 className="text-xl font-light">Coming holidays</h2>
			{upcoming.length === 0 ? (
				<p className="text-sm text-mute">No holidays listed.</p>
			) : (
				<ul className="flex flex-col gap-2.5">
					{upcoming.map((holiday) => (
						<li
							key={holiday.date}
							className="flex items-baseline justify-between gap-3 text-sm"
						>
							<span>
								{holiday.name}
								<span className="block text-xs text-mute">
									{holiday.region}
								</span>
							</span>
							<time dateTime={holiday.date} className="shrink-0 text-mute">
								{formatDate(holiday.date)}
							</time>
						</li>
					))}
				</ul>
			)}
		</CardLayoutComponent>
	);
}
