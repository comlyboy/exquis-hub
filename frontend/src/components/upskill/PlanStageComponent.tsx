import {
	StatusDotComponent,
	type StatusTone,
} from '@/components/ui/StatusDotComponent';
import { type AssignmentStatus, type PlanStage } from '@/data/upskill';

const stageTones: Record<PlanStage, StatusTone> = {
	Draft: 'info',
	'Waiting for approval': 'warn',
	'Sent back': 'danger',
	Active: 'success',
	History: 'info',
};

const assignmentTones: Record<AssignmentStatus, StatusTone> = {
	'Not started': 'warn',
	'In progress': 'info',
	Completed: 'success',
};

export function PlanStageComponent({ stage }: { stage: PlanStage }) {
	return <StatusDotComponent label={stage} tone={stageTones[stage]} />;
}

export function AssignmentStatusComponent({
	status,
	isOverdue,
}: {
	status: AssignmentStatus;
	isOverdue: boolean;
}) {
	return (
		<StatusDotComponent
			label={isOverdue ? `Overdue · ${status.toLowerCase()}` : status}
			tone={isOverdue ? 'danger' : assignmentTones[status]}
		/>
	);
}
