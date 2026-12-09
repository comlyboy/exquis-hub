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
import { FormFieldLayoutComponent } from '@/components/forms/FormFieldLayoutComponent';
import { ChevronDownIcon, CloseIcon } from '@/components/ui/icons';

interface IFormMultiSelectInputComponentProps<
	TFieldValues extends FieldValues,
> {
	name: FieldPath<TFieldValues>;
	label: string;
	control: Control<TFieldValues>;
	options: IComboboxChoice[];
	placeholder?: string;
	/** Makes it creatable, as on the select. The created choice is added to the selection. */
	onCreate?: (query: string) => Promise<IComboboxChoice | null>;
	createLabel?: (query: string) => string;
}

/**
 * The multi-select for forms. Chosen values are removable chips inside the field; typing filters the panel,
 * arrow keys move, and Enter toggles the highlighted choice without closing the panel, so several picks in
 * a row stay quick. Backspace on empty text removes the last chip. The field's value is an array of values.
 */
export function FormMultiSelectInputComponent<
	TFieldValues extends FieldValues,
>({
	name,
	label,
	control,
	options,
	placeholder = 'Choose people',
	onCreate,
	createLabel,
}: IFormMultiSelectInputComponentProps<TFieldValues>) {
	const { field, fieldState } = useController({ name, control });
	const selectedValues: string[] = field.value ?? [];
	const [isOpen, setIsOpen] = useState(false);
	// Inside a dialog the panel sits in the flow, so the dialog grows instead of clipping it.
	const [isInline, setIsInline] = useState(false);
	const [searchText, setSearchText] = useState('');
	const [highlightedIndex, setHighlightedIndex] = useState(0);
	const [isCreating, setIsCreating] = useState(false);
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
		setIsInline(!!containerRef.current?.closest('dialog'));
		setIsOpen(true);
	};
	const closePanel = () => {
		setIsOpen(false);
		setSearchText('');
		field.onBlur();
	};
	const toggle = (value: string) =>
		field.onChange(
			selectedValues.includes(value)
				? selectedValues.filter((item) => item !== value)
				: [...selectedValues, value],
		);
	const create = async () => {
		if (!onCreate || isCreating || !query) return;
		setIsCreating(true);
		const created = await onCreate(query);
		setIsCreating(false);
		if (!created) return;
		setCreatedChoices((current) => [...current, created]);
		field.onChange([...selectedValues, created.value]);
		setSearchText('');
	};

	useEffect(() => {
		if (!isOpen) return;
		const closeOnOutsideClick = (event: MouseEvent) => {
			if (!containerRef.current?.contains(event.target as Node)) closePanel();
		};
		document.addEventListener('mousedown', closeOnOutsideClick);
		return () => document.removeEventListener('mousedown', closeOnOutsideClick);
	}, [isOpen]); // oxlint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (isOpen)
			optionRefs.current[highlightedIndex]?.scrollIntoView?.({
				block: 'nearest',
			});
	}, [isOpen, highlightedIndex]);

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Backspace' && searchText === '') {
			const last = selectedValues.at(-1);
			if (last) toggle(last);
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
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
			if (choice) toggle(choice.value);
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
				<div
					onClick={() => {
						openPanel();
						inputRef.current?.focus();
					}}
					className={parseClassnames(
						'flex min-h-[52px] w-full cursor-text flex-wrap items-center gap-2 rounded-[28px] border bg-paper px-4 py-2 pr-12 focus-within:ring-2',
						{
							'border-danger focus-within:ring-danger/40': !!errorMessage,
							'border-rule focus-within:border-ink focus-within:ring-ink/20':
								!errorMessage,
						},
					)}
				>
					{selectedValues.map((value) => {
						const choice = allChoices.find((item) => item.value === value);
						return (
							<span
								key={value}
								className="flex items-center gap-1.5 rounded-full bg-chip py-1 pr-1.5 pl-3 text-sm text-on-chip"
							>
								{choice?.label ?? value}
								<button
									type="button"
									aria-label={`Remove ${choice?.label ?? value}`}
									onClick={(event) => {
										event.stopPropagation();
										toggle(value);
									}}
									className="grid size-5 cursor-pointer place-items-center rounded-full hover:bg-black/10"
								>
									<CloseIcon className="size-3" />
								</button>
							</span>
						);
					})}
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
						value={searchText}
						placeholder={selectedValues.length === 0 ? placeholder : ''}
						onFocus={openPanel}
						onChange={(event) => {
							openPanel();
							setSearchText(event.target.value);
							setHighlightedIndex(0);
						}}
						onKeyDown={handleKeyDown}
						onBlur={(event) => {
							if (!containerRef.current?.contains(event.relatedTarget as Node))
								closePanel();
						}}
						className="min-w-24 flex-1 bg-transparent py-1.5 text-ink outline-none focus-visible:!outline-none placeholder:text-mute"
					/>
				</div>
				<ChevronDownIcon
					className={parseClassnames(
						'pointer-events-none absolute top-[26px] right-5 size-5 -translate-y-1/2 text-mute transition-transform',
						{ 'rotate-180': isOpen },
					)}
				/>
				{isOpen && (
					<ComboboxOptionsComponent
						isInline={isInline}
						id={`${name}-listbox`}
						isMulti
						choices={filteredChoices}
						isSelected={(value) => selectedValues.includes(value)}
						highlightedIndex={highlightedIndex}
						onHighlight={setHighlightedIndex}
						onPick={(choice) => toggle(choice.value)}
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
