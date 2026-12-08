import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { initUseForm } from '@/hooks/initUseForm';
import { notifyNotConnected } from '@/lib/not-connected';
import { toOptions } from '@/lib/options';
import {
	assignCourseSchema,
	type AssignCourseValues,
} from '@/schemas/modules.schema';
import { useCoursesStore } from '@/store/courses.store';

export function AssignCourseFormComponent({ onDone }: { onDone: () => void }) {
	const courses = useCoursesStore((state) => state.courses);
	const { control, handleSubmit, formState } = initUseForm<AssignCourseValues>({
		formSchema: assignCourseSchema,
		defaultValues: { course: '', audience: '', dueDate: '' },
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit(() => {
				notifyNotConnected('Assigning a course');
				onDone();
			})}
		>
			<FormSelectInputComponent
				control={control}
				name="course"
				label="Course"
				options={toOptions(courses.map((course) => course.title))}
			/>
			<FormSelectInputComponent
				control={control}
				name="audience"
				label="Who takes it"
				options={toOptions(['Everyone', 'Design team', 'New starters'])}
			/>
			<FormTextInputComponent
				control={control}
				name="dueDate"
				label="Due date"
				type="date"
			/>
			<SubmitButtonComponent
				textContent="Assign course"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}
