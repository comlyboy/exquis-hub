import { type ICheckIn } from '@/data/upskill';
import { formatDate } from '@/lib/format';

export function CheckInListComponent({ checkIns }: { checkIns: ICheckIn[] }) {
	if (!checkIns.length) return <p className="text-mute">No check-ins yet.</p>;

	return (
		<ul className="flex flex-col divide-y divide-rule">
			{checkIns.map((checkIn) => (
				<li key={checkIn.id} className="flex flex-col gap-1 py-3">
					<span className="text-[13px] text-mute">
						{formatDate(checkIn.createdAt)} · {checkIn.targetTitle}
					</span>
					<span>{checkIn.progress}</span>
					{checkIn.blockers && (
						<span className="text-danger">Blocked: {checkIn.blockers}</span>
					)}
					<span className="text-mute">Next: {checkIn.nextSteps}</span>
					{checkIn.link && (
						<a
							href={checkIn.link}
							target="_blank"
							rel="noopener noreferrer nofollow"
							className="text-link underline"
						>
							Evidence link
						</a>
					)}
					{checkIn.fileName && (
						<span className="text-[13px] text-mute">
							File: {checkIn.fileName}
						</span>
					)}
				</li>
			))}
		</ul>
	);
}
