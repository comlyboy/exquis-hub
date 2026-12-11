import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { parseClassnames } from '@/utils/parseClassnames';

interface IFormPinInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	/** How many digits make up the code. */
	length?: number;
	/** A small action beside the label, such as "Resend code". */
	actionText?: string;
	onAction?: () => void;
}

/**
 * A numeric code input: one box per digit, moving on as you type, back on Backspace, and the whole code can be
 * pasted at once. The field still holds one string of digits, like a plain text input.
 */
export function FormPinInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	length = 6,
	actionText,
	onAction,
}: IFormPinInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
	const errorMessage = fieldState.error?.message;
	const value: string = field.value ?? '';
	const digits = Array.from({ length }, (_, index) => value[index] ?? '');

	const handleChange = (index: number, rawValue: string) => {
		const typed = rawValue.replace(/\D/g, '');
		const nextDigits = [...digits];
		if (!typed) {
			nextDigits[index] = '';
			field.onChange(nextDigits.join(''));
			return;
		}
		// More than one character at once: spread the extra digits over the next boxes.
		typed.split('').forEach((character, offset) => {
			if (index + offset < length) nextDigits[index + offset] = character;
		});
		field.onChange(nextDigits.join(''));
		inputRefs.current[Math.min(index + typed.length, length - 1)]?.focus();
	};

	const handleKeyDown = (
		index: number,
		event: KeyboardEvent<HTMLInputElement>,
	) => {
		if (event.key === 'Backspace' && !digits[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
		event.preventDefault();
		const pasted = event.clipboardData
			.getData('text')
			.replace(/\D/g, '')
			.slice(0, length);
		if (!pasted) return;
		field.onChange(pasted);
		inputRefs.current[Math.min(pasted.length, length - 1)]?.focus();
	};

	return (
		<div className="mb-4">
			<div className="mb-1.5 flex items-center justify-between px-2">
				<span id={`${name}-label`} className="text-sm text-mute">
					{label}
				</span>
				{actionText && (
					<button
						type="button"
						onClick={onAction}
						className="cursor-pointer text-sm text-link hover:underline"
					>
						{actionText}
					</button>
				)}
			</div>
			<div
				role="group"
				aria-labelledby={`${name}-label`}
				className="flex justify-between gap-2"
			>
				{digits.map((digit, index) => (
					<input
						key={index}
						ref={(element) => {
							inputRefs.current[index] = element;
						}}
						id={index === 0 ? name : undefined}
						type="tel"
						inputMode="numeric"
						pattern="[0-9]*"
						autoComplete={index === 0 ? 'one-time-code' : 'off'}
						maxLength={1}
						value={digit}
						onChange={(event) => handleChange(index, event.target.value)}
						onKeyDown={(event) => handleKeyDown(index, event)}
						onPaste={handlePaste}
						onBlur={field.onBlur}
						aria-label={`Digit ${index + 1} of ${length}`}
						aria-invalid={fieldState.invalid}
						className={parseClassnames(
							'size-13 min-w-0 flex-1 rounded-[14px] border bg-paper text-center text-lg font-medium text-ink outline-none focus:ring-2',
							{
								'border-danger focus:ring-danger/40': !!errorMessage,
								'border-rule focus:border-ink focus:ring-ink/20': !errorMessage,
							},
						)}
					/>
				))}
			</div>
			{errorMessage && (
				<p role="alert" className="mt-1.5 px-2 text-sm text-danger">
					{errorMessage}
				</p>
			)}
		</div>
	);
}
