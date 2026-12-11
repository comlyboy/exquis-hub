import { useState } from 'react';

import { SelectInputComponent } from '@/components/forms/SelectInputComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { IconButtonComponent } from '@/components/ui/IconButtonComponent';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons';
import { dummyHolidays, type ILeaveRequest } from '@/data/hr';
import { formatDate } from '@/lib/format';
import { overlaps, todayIso } from '@/lib/leave';
import { parseClassnames } from '@/utils/parseClassnames';

interface ILeaveCalendarComponentProps {
	/** The leave of the people the viewer may see. */
	requests: ILeaveRequest[];
	/** Who is shown, in words: "Everyone", "Your team" or "You". */
	scopeLabel: string;
	/** Maps a person's name to their department, for the department filter. */
	departmentOf: (employee: string) => string | undefined;
	/** Offered only to HR, who see every department. */
	departments?: string[];
}

const dayPart = (day: number) => String(day).padStart(2, '0');

/** One month, Monday first: who is off each day, and the company holidays. */
export function LeaveCalendarComponent({
	requests,
	scopeLabel,
	departmentOf,
	departments,
}: ILeaveCalendarComponentProps) {
	const today = todayIso();
	const [monthStart, setMonthStart] = useState(
		() => new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1),
	);
	const [department, setDepartment] = useState('All');
	const year = monthStart.getFullYear();
	const month = monthStart.getMonth();
	const monthPrefix = `${year}-${dayPart(month + 1)}`;
	const monthRange = {
		from: `${monthPrefix}-01`,
		to: `${monthPrefix}-${dayPart(new Date(year, month + 1, 0).getDate())}`,
	};
	const leadingBlanks = (monthStart.getDay() + 6) % 7;
	const dayCount = new Date(year, month + 1, 0).getDate();
	// 2026-01-05 is a Monday, so these are the weekday names in order, in the reader's locale.
	const weekdays = Array.from({ length: 7 }, (_, index) =>
		new Date(2026, 0, 5 + index).toLocaleDateString(undefined, {
			weekday: 'short',
		}),
	);

	const shown = requests.filter(
		(request) =>
			request.status !== 'Rejected' &&
			(department === 'All' || departmentOf(request.employee) === department),
	);
	const offThisMonth = shown
		.filter((request) => overlaps(request, monthRange))
		.sort((a, b) => a.from.localeCompare(b.from));
	const moveMonth = (change: number) =>
		setMonthStart(new Date(year, month + change, 1));

	return (
		<CardLayoutComponent dataTour="leave-calendar" className="gap-3 p-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 className="text-xl font-light">
						{monthStart.toLocaleDateString(undefined, {
							month: 'long',
							year: 'numeric',
						})}
					</h2>
					<p className="text-sm text-mute">Showing: {scopeLabel}</p>
				</div>
				<div className="flex items-center gap-2">
					{departments && departments.length > 1 && (
						<div className="w-44">
							<SelectInputComponent
								id="leave-department"
								ariaLabel="Department"
								size="compact"
								value={department}
								options={[
									{ value: 'All', label: 'All departments' },
									...departments.map((name) => ({ value: name, label: name })),
								]}
								onChange={setDepartment}
							/>
						</div>
					)}
					<IconButtonComponent
						label="Previous month"
						size="small"
						icon={ChevronLeftIcon}
						onClick={() => moveMonth(-1)}
					/>
					<IconButtonComponent
						label="Next month"
						size="small"
						icon={ChevronRightIcon}
						onClick={() => moveMonth(1)}
					/>
				</div>
			</div>

			<div className="grid grid-cols-7 gap-y-1 text-center">
				{weekdays.map((weekday) => (
					<span key={weekday} className="text-xs text-mute">
						{weekday}
					</span>
				))}
				{Array.from({ length: leadingBlanks }, (_, index) => (
					<span key={`blank-${index}`} />
				))}
				{Array.from({ length: dayCount }, (_, index) => {
					const day = index + 1;
					const isoDate = `${monthPrefix}-${dayPart(day)}`;
					const column = (leadingBlanks + index) % 7;
					const peopleOff = shown.filter(
						(request) => isoDate >= request.from && isoDate <= request.to,
					);
					const holiday = dummyHolidays.find(
						(candidate) => candidate.date === isoDate,
					);
					const description = [
						holiday && `${holiday.name} (${holiday.region})`,
						...peopleOff.map(
							(request) =>
								`${request.employee}, ${request.type.toLowerCase()}${request.status === 'Pending' ? ' (waiting)' : ''}`,
						),
					]
						.filter(Boolean)
						.join('\n');
					return (
						<div
							key={day}
							title={description || undefined}
							data-day={isoDate}
							className={parseClassnames(
								'mx-0.5 flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-sm',
								{
									'bg-rule/50': Boolean(holiday),
									'ring-1 ring-accent': isoDate === today,
									'text-mute': column > 4 && !holiday,
								},
							)}
						>
							<span>{day}</span>
							<span className="flex h-1.5 items-center gap-0.5">
								{peopleOff.slice(0, 3).map((request) => (
									<span
										key={request.id}
										aria-hidden="true"
										className={parseClassnames('size-1.5 rounded-full', {
											'bg-accent': request.status === 'Approved',
											'border border-accent': request.status === 'Pending',
										})}
									/>
								))}
							</span>
						</div>
					);
				})}
			</div>

			<div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
				<span className="flex items-center gap-1.5">
					<span className="size-1.5 rounded-full bg-accent" /> Approved
				</span>
				<span className="flex items-center gap-1.5">
					<span className="size-1.5 rounded-full border border-accent" />{' '}
					Waiting
				</span>
				<span className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-sm bg-rule/70" /> Holiday
				</span>
			</div>

			<div className="border-t border-rule pt-3">
				<h3 className="mb-2 text-sm font-medium">Off this month</h3>
				{offThisMonth.length === 0 ? (
					<p className="text-sm text-mute">Nobody is off.</p>
				) : (
					<ul className="flex flex-col gap-1.5">
						{offThisMonth.map((request) => (
							<li
								key={request.id}
								className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"
							>
								<span>
									{request.employee}
									<span className="text-mute">
										{' '}
										· {request.type}
										{request.status === 'Pending' && ' · waiting'}
									</span>
								</span>
								<span className="text-mute">
									{formatDate(request.from)}
									{request.to !== request.from &&
										` to ${formatDate(request.to)}`}
								</span>
							</li>
						))}
					</ul>
				)}
			</div>
		</CardLayoutComponent>
	);
}
