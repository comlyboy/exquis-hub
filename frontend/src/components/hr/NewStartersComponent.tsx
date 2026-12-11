import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { ChipComponent } from '@/components/ui/ChipComponent';
import { type INewStarter } from '@/data/hr';
import { formatDate } from '@/lib/format';

/** New starters and their onboarding checklists, for HR. */
export function NewStartersComponent({
	starters,
}: {
	starters: INewStarter[];
}) {
	if (starters.length === 0) return null;
	return (
		<section
			id="new-starters"
			aria-label="New starters"
			className="scroll-mt-4"
		>
			<h2 className="mb-3 text-xl font-light">New starters</h2>
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				{starters.map((starter) => {
					const done = starter.steps.filter((step) => step.isDone).length;
					return (
						<CardLayoutComponent
							key={starter.name}
							className="gap-3 rounded-[28px] p-5"
						>
							<div>
								<h3 className="text-[22px] leading-tight font-light">
									{starter.name}
								</h3>
								<p className="text-sm text-mute">
									{starter.role} · starts {formatDate(starter.startDate)}
								</p>
							</div>
							<div>
								<p className="mb-1.5 text-[13px] text-mute">
									{done} of {starter.steps.length} steps done
								</p>
								<div className="h-1.5 overflow-hidden rounded-full bg-rule">
									<div
										className="h-full bg-accent"
										style={{
											width: `${(done / starter.steps.length) * 100}%`,
										}}
									/>
								</div>
							</div>
							<div className="flex flex-wrap gap-2">
								{starter.steps.map((step) => (
									<ChipComponent
										key={step.label}
										title={step.isDone ? `✓ ${step.label}` : step.label}
										detail={step.owner}
									/>
								))}
							</div>
						</CardLayoutComponent>
					);
				})}
			</div>
		</section>
	);
}
