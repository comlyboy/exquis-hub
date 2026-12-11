import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent,
} from 'react';

import {
	ComboboxOptionsComponent,
	type IComboboxChoice,
} from '@/components/forms/ComboboxOptionsComponent';
import { controlClassNames } from '@/components/forms/control-class-names';
import { ChevronDownIcon } from '@/components/ui/icons';
import { parseClassnames } from '@/utils/parseClassnames';

export interface ISelectInputComponentProps {
	/** The input's id. The panel is `${id}-listbox`. */
	id: string;
	value: string;
	onChange: (value: string) => void;
	options: IComboboxChoice[];
	placeholder?: string;
	/**
	 * Makes the select creatable: text that matches no option becomes a "Create ..." row. Resolve the new
	 * choice to select it, or `null` to leave the panel open (for example after a failure already reported).
	 */
	onCreate?: (query: string) => Promise<IComboboxChoice | null>;
	/** The create row's label. Defaults to `Create "<query>"`. */
	createLabel?: (query: string) => string;
	disabled?: boolean;
	onBlur?: () => void;
	isInvalid?: boolean;
	/** The id of the error message that describes this control. */
	errorId?: string;
	/** For a select with no visible label, such as the one on a ticket card. */
	ariaLabel?: string;
	/** `compact` for a select that sits inside a card or a toolbar, next to its content. */
	size?: 'default' | 'compact';
}

/**
 * The searchable select: a combobox in place of the browser's own dropdown. Click or focus to open, type to
 * filter, arrow keys to move, Enter to choose. With `onCreate`, a typed value with no match can become a new
 * choice. Not tied to a form: `FormSelectInputComponent` wraps it for react-hook-form fields, and it can be used
 * on its own for a choice that acts at once, such as moving a ticket.
 */
export function SelectInputComponent({
	id,
	value,
	onChange,
	options,
	placeholder = 'Choose one',
	onCreate,
	createLabel,
	disabled,
	onBlur,
	isInvalid,
	errorId,
	ariaLabel,
	size = 'default',
}: ISelectInputComponentProps) {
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

	const allChoices = useMemo(
		() => [
			...options,
			...createdChoices.filter(
				(created) => !options.some((option) => option.value === created.value),
			),
		],
		[options, createdChoices],
	);
	const selectedChoice = allChoices.find((choice) => choice.value === value);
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
		if (disabled) return;
		setSearchText('');
		setIsInline(!!containerRef.current?.closest('dialog'));
		const selectedIndex = allChoices.findIndex(
			(choice) => choice.value === value,
		);
		setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
		setIsOpen(true);
	};
	const closePanel = () => {
		setIsOpen(false);
		setSearchText('');
		onBlur?.();
	};
	const pick = (choice: IComboboxChoice) => {
		onChange(choice.value);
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
		<div ref={containerRef} className="relative">
			<input
				ref={inputRef}
				id={id}
				role="combobox"
				autoComplete="off"
				aria-label={ariaLabel}
				aria-expanded={isOpen}
				aria-haspopup="listbox"
				aria-controls={`${id}-listbox`}
				aria-invalid={isInvalid}
				aria-describedby={errorId}
				disabled={disabled}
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
					controlClassNames(!!isInvalid),
					'cursor-pointer placeholder:text-mute focus:cursor-text disabled:cursor-not-allowed disabled:opacity-60',
					{
						'pr-12': size === 'default',
						'py-2 pr-10 pl-4 text-sm': size === 'compact',
					},
				)}
			/>
			<ChevronDownIcon
				className={parseClassnames(
					'pointer-events-none absolute top-1/2 -translate-y-1/2 text-mute transition-transform',
					{
						'right-5 size-5': size === 'default',
						'right-4 size-4': size === 'compact',
						'rotate-180': isOpen,
					},
				)}
			/>
			{isOpen && (
				<ComboboxOptionsComponent
					isInline={isInline}
					id={`${id}-listbox`}
					choices={filteredChoices}
					isSelected={(choiceValue) => choiceValue === value}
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
									label: (createLabel ?? ((text) => `Create "${text}"`))(query),
									isCreating,
									onCreate: () => void create(),
								}
							: undefined
					}
				/>
			)}
		</div>
	);
}
