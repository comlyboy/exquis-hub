import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent,
} from 'react';
import {
	useController,
	type Control,
	type FieldPath,
	type FieldValues,
} from 'react-hook-form';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import {
	ComboboxOptionsComponent,
	type IComboboxChoice,
} from '@/components/forms/ComboboxOptionsComponent';
import { controlClassNames } from '@/components/forms/control-class-names';
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';
import { ChevronDownIcon } from '@/components/ui/icons';

interface IFormSelectInputComponentProps<TFieldValues extends FieldValues> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	options: IComboboxChoice[];
	placeholder?: string;
	/**
	 * Makes the select creatable: text that matches no option becomes a "Create ..." row. Resolve the new
	 * choice to select it, or `null` to leave the panel open (for example after a failure already reported).
	 */
	onCreate?: (query: string) => Promise<IComboboxChoice | null>;
	/** The create row's label. Defaults to `Create "<query>"`. */
	createLabel?: (query: string) => string;
}

/**
 * The select for forms: a searchable combobox in place of the browser's own dropdown. Click or focus to
 * open, type to filter, arrow keys to move, Enter to choose. With `onCreate`, a typed value with no match can
 * become a new choice in the same field. The empty value is the placeholder, so a schema rule such as
 * `min(1, 'Choose one')` still rejects it.
 */
export function FormSelectInputComponent<TFieldValues extends FieldValues>({
	name,
	label,
	control,
	options,
	placeholder = 'Choose one',
	onCreate,
	createLabel,
}: IFormSelectInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const [isOpen, setIsOpen] = useState(false);
	// Inside a dialog the panel sits in the flow, so the dialog grows instead of clipping it.
	const [isInline, setIsInline] = useState(false);
	const [searchText, setSearchText] = useState('');
	const [highlightedIndex, setHighlightedIndex] = useState(0);
	const [isCreating, setIsCreating] = useState(false);
	// Choices made here that the caller's list may not have yet, so a new value shows its label at once.
	const [createdChoices, setCreatedChoices] = useState<IComboboxChoice[]>([]);
	const containerRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const optionRefs = useRef<Record<number, HTMLButtonElement | null>>({});
	const errorMessage = fieldState.error?.message;

	const allChoices = useMemo(
		() => [
			...options,
			...createdChoices.filter(
				(created) => !options.some((option) => option.value === created.value),
			),
		],
		[options, createdChoices],
	);
	const selectedChoice = allChoices.find(
		(choice) => choice.value === field.value,
	);
	const query = searchText.trim();
	const filteredChoices = useMemo(
		() =>
			query
				? allChoices.filter((choice) =>
						choice.label.toLowerCase().includes(query.toLowerCase()),
					)
				: allChoices,
		[allChoices, query],
	);
	const canCreate =
		!!onCreate &&
		query !== '' &&
		!allChoices.some(
			(choice) => choice.label.toLowerCase() === query.toLowerCase(),
		);
	const createRowIndex = filteredChoices.length;
	const lastIndex = filteredChoices.length - 1 + (canCreate ? 1 : 0);

	const openPanel = () => {
		if (field.disabled) return;
		setSearchText('');
		setIsInline(!!containerRef.current?.closest('dialog'));
		const selectedIndex = allChoices.findIndex(
			(choice) => choice.value === field.value,
		);
		setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
		setIsOpen(true);
	};
	const closePanel = () => {
		setIsOpen(false);
		setSearchText('');
		field.onBlur();
	};
	const pick = (choice: IComboboxChoice) => {
		field.onChange(choice.value);
		setIsOpen(false);
		setSearchText('');
		inputRef.current?.blur();
	};
	const create = async () => {
		if (!onCreate || isCreating || !query) return;
		setIsCreating(true);
		const created = await onCreate(query);
		setIsCreating(false);
		if (!created) return;
		setCreatedChoices((current) => [...current, created]);
		pick(created);
	};

	useEffect(() => {
		if (!isOpen) return;
		const closeOnOutsideClick = (event: MouseEvent) => {
			if (!containerRef.current?.contains(event.target as Node)) closePanel();
		};
		document.addEventListener('mousedown', closeOnOutsideClick);
		return () => document.removeEventListener('mousedown', closeOnOutsideClick);
		// closePanel only reads the field's stable callbacks
	}, [isOpen]); // oxlint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (isOpen)
			optionRefs.current[highlightedIndex]?.scrollIntoView?.({
				block: 'nearest',
			});
	}, [isOpen, highlightedIndex]);

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (!isOpen) return openPanel();
			setHighlightedIndex((index) =>
				event.key === 'ArrowDown'
					? Math.min(index + 1, lastIndex)
					: Math.max(index - 1, 0),
			);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			if (!isOpen) return openPanel();
			if (canCreate && highlightedIndex === createRowIndex)
				return void create();
			const choice = filteredChoices[highlightedIndex];
			if (choice) pick(choice);
		} else if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			closePanel();
		}
	};

	return (
		<FormFieldLayoutComponent
			name={name}
			label={label}
			errorMessage={errorMessage}
		>
			<div ref={containerRef} className="relative">
				<input
					ref={inputRef}
					id={name}
					role="combobox"
					autoComplete="off"
					aria-expanded={isOpen}
					aria-haspopup="listbox"
					aria-controls={`${name}-listbox`}
					aria-invalid={fieldState.invalid}
					aria-describedby={errorMessage ? `${name}-error` : undefined}
					disabled={field.disabled}
					value={isOpen ? searchText : (selectedChoice?.label ?? '')}
					placeholder={
						isOpen ? (selectedChoice?.label ?? placeholder) : placeholder
					}
					onFocus={openPanel}
					onClick={openPanel}
					onChange={(event) => {
						if (!isOpen) setIsOpen(true);
						setSearchText(event.target.value);
						setHighlightedIndex(0);
					}}
					onKeyDown={handleKeyDown}
					onBlur={(event) => {
						// An outside click is handled above; this covers tabbing away.
						if (!containerRef.current?.contains(event.relatedTarget as Node))
							closePanel();
					}}
					className={parseClassnames(
						controlClassNames(!!errorMessage),
						'cursor-pointer pr-12 placeholder:text-mute focus:cursor-text disabled:cursor-not-allowed disabled:opacity-60',
					)}
				/>
				<ChevronDownIcon
					className={parseClassnames(
						'pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-mute transition-transform',
						{ 'rotate-180': isOpen },
					)}
				/>
				{isOpen && (
					<ComboboxOptionsComponent
						isInline={isInline}
						id={`${name}-listbox`}
						choices={filteredChoices}
						isSelected={(value) => value === field.value}
						highlightedIndex={highlightedIndex}
						onHighlight={setHighlightedIndex}
						onPick={pick}
						searchText={searchText}
						registerOption={(index, element) => {
							optionRefs.current[index] = element;
						}}
						create={
							canCreate
								? {
										label: (createLabel ?? ((text) => `Create "${text}"`))(
											query,
										),
										isCreating,
										onCreate: () => void create(),
									}
								: undefined
						}
					/>
				)}
			</div>
		</FormFieldLayoutComponent>
	);
}
